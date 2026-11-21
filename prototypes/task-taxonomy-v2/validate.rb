#!/usr/bin/env ruby
# frozen_string_literal: true

require "cgi"
require "json"
require "yaml"

ROOT = File.expand_path("../..", __dir__)
RECORDS_ROOT = ENV.fetch("TASK_TAXONOMY_RECORDS_DIR", File.join(ROOT, "database", "records"))
CONFIG_PATH = File.join(__dir__, "pilot.yaml")
CONTEXTS_PATH = File.join(__dir__, "pilot-contexts.generated.yaml")
LEDGER_PATH = File.join(__dir__, "migration-ledger.generated.yaml")
HTML_PATH = File.join(__dir__, "task-taxonomy-v2-prototype.html")

LEGACY_COMPOSITIONS = {
  "single_gene" => [{ "genetic" => 1 }],
  "gene_combination" => [{ "genetic" => 2 }],
  "single_compound" => [{ "chemical" => 1 }],
  "compound_combination" => [{ "chemical" => 2 }],
  "cytokine" => [{ "biological" => 1 }]
}.freeze

def fail!(message)
  raise ArgumentError, message
end

def deep_copy(value)
  Marshal.load(Marshal.dump(value))
end

def deep_merge(left, right)
  return deep_copy(right) unless left.is_a?(Hash) && right.is_a?(Hash)

  left.merge(right) do |_key, old_value, new_value|
    old_value.is_a?(Hash) && new_value.is_a?(Hash) ? deep_merge(old_value, new_value) : deep_copy(new_value)
  end
end

def base_context(record_name, source)
  compositions = LEGACY_COMPOSITIONS[source.fetch("perturbation_modality")]
  fail!("#{record_name}/#{source['id']}: legacy modality needs an explicit composition override") unless compositions

  result = {
    "id" => source.fetch("id"),
    "source_record" => record_name,
    "source_context_ids" => [source.fetch("id")],
    "datasets" => deep_copy(source.fetch("datasets")),
    "intervention_compositions" => deep_copy(compositions)
  }
  result["dataset_selections"] = deep_copy(source["dataset_selections"]) if source["dataset_selections"]
  result["evidence"] = deep_copy(source["evidence"]) if source["evidence"]
  result["source_details"] = source["details"] if source["details"] && !source["details"].strip.empty?
  result
end

def build_context(record_name, source, paper_config, override = {})
  source_with_override = deep_copy(source)
  if !LEGACY_COMPOSITIONS.key?(source.fetch("perturbation_modality")) && !override.key?("intervention_compositions")
    fail!("#{record_name}/#{source['id']}: mixed/other modality requires an explicit composition override")
  end
  source_with_override["perturbation_modality"] = "single_gene" unless LEGACY_COMPOSITIONS.key?(source.fetch("perturbation_modality"))

  context = base_context(record_name, source_with_override)
  context["target_context_data"] = paper_config.fetch("default_target_context_data")
  context = deep_merge(context, override)
  context.delete("dataset_selections") if override.key?("datasets") && !override.key?("dataset_selections")
  context
end

def validate_context!(context, vocab)
  label = "#{context['source_record']}/#{context['id']}"
  compositions = context["intervention_compositions"]
  fail!("#{label}: intervention_compositions must be a non-empty list") unless compositions.is_a?(Array) && !compositions.empty?

  normalized = []
  compositions.each do |composition|
    fail!("#{label}: every composition must be a non-empty map") unless composition.is_a?(Hash) && !composition.empty?
    composition.each do |kind, count|
      fail!("#{label}: unknown component kind #{kind.inspect}") unless vocab.fetch("component_kinds").include?(kind)
      fail!("#{label}: component counts must be positive integers") unless count.is_a?(Integer) && count.positive?
    end
    signature = composition.sort.to_h
    fail!("#{label}: duplicate intervention composition") if normalized.include?(signature)
    normalized << signature
  end

  pooled = context["composition_reporting"]
  if compositions.length > 1
    fail!("#{label}: multiple compositions require composition_reporting: pooled") unless pooled == "pooled"
  elsif pooled
    fail!("#{label}: composition_reporting is only valid for multiple compositions")
  end

  target_data = context["target_context_data"]
  fail!("#{label}: invalid target_context_data #{target_data.inspect}") unless vocab.fetch("target_context_data").include?(target_data)

  support = context["target_context_combination_component_support"]
  if support
    fail!("#{label}: combination support requires exactly one target composition") unless compositions.length == 1
    target = compositions.first
    fail!("#{label}: combination support is invalid for a singleton target") unless target.values.sum > 1
    available = support["available"]
    fail!("#{label}: support.available must be a map") unless available.is_a?(Hash)
    fail!("#{label}: support must explicitly cover every target component kind") unless available.keys.sort == target.keys.sort
    available.each do |kind, count|
      fail!("#{label}: support kind #{kind.inspect} is absent from the target") unless target.key?(kind)
      fail!("#{label}: support counts must be non-negative integers") unless count.is_a?(Integer) && count >= 0
      fail!("#{label}: support count exceeds the target composition") if count > target.fetch(kind)
    end
  end

  %w[dose_generalization time_generalization].each do |field|
    value = context[field]
    next unless value
    fail!("#{label}: invalid #{field} #{value.inspect}") unless vocab.fetch("ordered_axis_regimes").include?(value)
  end

  %w[split_provenance external_training_provenance].each do |field|
    value = context[field]
    next unless value
    fail!("#{label}: #{field} must be non-empty free text") unless value.is_a?(String) && !value.strip.empty?
  end
end

def build_prototype(config)
  contexts = []
  ledger = []
  source_context_count = 0

  config.fetch("papers").each do |record_name, paper_config|
    record_path = File.join(RECORDS_ROOT, "#{record_name}.yaml")
    fail!("missing canonical record #{record_path}") unless File.exist?(record_path)
    record = YAML.load_file(record_path)
    source_contexts = record.fetch("contexts")
    source_context_count += source_contexts.length

    known_ids = source_contexts.map { |context| context.fetch("id") }
    configured_ids = [paper_config.fetch("exclude", {}).keys, paper_config.fetch("replace", {}).keys,
                      paper_config.fetch("overrides", {}).keys].flatten
    unknown = configured_ids - known_ids
    fail!("#{record_name}: configuration references unknown contexts #{unknown.inspect}") unless unknown.empty?
    configured_counts = configured_ids.each_with_object(Hash.new(0)) { |id, counts| counts[id] += 1 }
    conflicting = configured_counts.select { |_id, count| count > 1 }.keys
    fail!("#{record_name}: contexts configured more than once #{conflicting.inspect}") unless conflicting.empty?

    source_contexts.each do |source|
      source_id = source.fetch("id")
      if (reason = paper_config.fetch("exclude", {})[source_id])
        ledger << {
          "source_record" => record_name,
          "source_context_id" => source_id,
          "action" => "exclude",
          "target_context_ids" => [],
          "rationale" => reason
        }
        next
      end

      replacement = paper_config.fetch("replace", {})[source_id]
      if replacement
        target_ids = []
        replacement.fetch("contexts").each do |replacement_context|
          context = build_context(record_name, source, paper_config, replacement_context)
          validate_context!(context, config.fetch("controlled_vocabulary"))
          fail!("duplicate prototype context #{record_name}/#{context['id']}") if contexts.any? { |item| item["source_record"] == record_name && item["id"] == context["id"] }
          contexts << context
          target_ids << context.fetch("id")
        end
        ledger << {
          "source_record" => record_name,
          "source_context_id" => source_id,
          "action" => target_ids.length > 1 ? "split" : "replace",
          "target_context_ids" => target_ids,
          "rationale" => replacement.fetch("rationale")
        }
        next
      end

      override = paper_config.fetch("overrides", {})[source_id] || {}
      context = build_context(record_name, source, paper_config, override)
      validate_context!(context, config.fetch("controlled_vocabulary"))
      contexts << context
      ledger << {
        "source_record" => record_name,
        "source_context_id" => source_id,
        "action" => "retain",
        "target_context_ids" => [context.fetch("id")],
        "rationale" => "Direct translation into the prototype taxonomy."
      }
    end
  end

  fail!("pilot must contain 40 papers, found #{config.fetch('papers').length}") unless config.fetch("papers").length == 40
  fail!("pilot must account for 127 source contexts, found #{source_context_count}") unless source_context_count == 127
  excluded = ledger.count { |item| item["action"] == "exclude" }
  fail!("pilot must contain 14 source-backed exclusions, found #{excluded}") unless excluded == 14
  fail!("ledger must account for every source context") unless ledger.length == source_context_count

  [contexts, ledger, source_context_count]
end

def dump_yaml(path, root_key, value)
  payload = {
    "generated_by" => "prototypes/task-taxonomy-v2/validate.rb",
    "status" => "throwaway prototype; not canonical Atlas data",
    root_key => value
  }
  File.write(path, YAML.dump(payload))
end

def html_document(contexts, ledger, source_count)
  data = JSON.generate({ contexts: contexts, ledger: ledger })
  excluded = ledger.count { |item| item["action"] == "exclude" }
  split = ledger.count { |item| item["action"] == "split" }
  <<~HTML
    <!doctype html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Task-taxonomy v2 logic prototype</title>
      <style>
        :root { color-scheme: dark; --bg:#0d1a22; --panel:#152631; --line:#355160; --text:#eef5f8; --muted:#a9bbc5; --accent:#7cc8eb; --warn:#efb56a; }
        * { box-sizing: border-box; }
        body { margin:0; background:var(--bg); color:var(--text); font:15px/1.45 system-ui,sans-serif; }
        main { max-width:1180px; margin:auto; padding:32px; }
        h1 { font-size:30px; margin:0 0 8px; } h2 { font-size:18px; margin:0 0 14px; } p { color:var(--muted); }
        .summary,.state,.walkthrough { border:1px solid var(--line); border-radius:14px; background:var(--panel); padding:18px; margin:18px 0; }
        .counts { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; }
        .count { padding:12px; border:1px solid var(--line); border-radius:10px; } .count strong { display:block; font-size:24px; color:var(--accent); }
        button { background:#203743; color:var(--text); border:1px solid var(--line); border-radius:999px; padding:8px 13px; cursor:pointer; }
        button:hover,button.active { border-color:var(--accent); color:var(--accent); }
        .buttons,.tabs { display:flex; flex-wrap:wrap; gap:8px; margin:12px 0; }
        .grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
        .card { border:1px solid var(--line); border-radius:10px; padding:12px; min-width:0; }
        .card h3 { margin:0 0 8px; font-size:15px; color:var(--accent); } .card dl { display:grid; grid-template-columns:145px 1fr; margin:0; gap:4px 8px; }
        dt { color:var(--muted); } dd { margin:0; overflow-wrap:anywhere; }
        .notice { color:var(--warn); } code { color:#c8eaff; } .hidden { display:none; }
        @media (max-width:760px) { main{padding:18px}.counts,.grid{grid-template-columns:1fr}.card dl{grid-template-columns:1fr} }
      </style>
    </head>
    <body><main>
      <h1>Task-taxonomy v2 logic prototype</h1>
      <p>This demo tests whether the proposed structured fields can represent the 40-paper pilot without <code>mixed</code> or artificial supervision percentages. It does not modify the Atlas database.</p>
      <section class="summary">
        <div class="counts">
          <div class="count"><strong>40</strong>papers</div>
          <div class="count"><strong>#{source_count}</strong>source contexts</div>
          <div class="count"><strong>#{contexts.length}</strong>prototype contexts</div>
          <div class="count"><strong>#{excluded}</strong>excluded contexts</div>
        </div>
        <p>#{split} source contexts split into multiple source-reported task strata. Select a view below to inspect the complete resulting state.</p>
      </section>
      <section class="state">
        <h2>Current state</h2>
        <div class="buttons" id="filters"></div>
        <p id="state-summary"></p>
        <div class="grid" id="cards"></div>
      </section>
      <section class="walkthrough">
        <h2>Guided edge cases</h2>
        <div class="tabs" id="scenario-tabs"></div>
        <div id="scenario"></div>
      </section>
    </main>
    <script>
      const PILOT = #{data};

      // Portable pure logic module: no DOM access.
      const TaxonomyPrototype = (() => {
        const scenarios = [
          { id:'support', label:'0/2 support', description:'Existing free-text support strata become separate contexts with structured constituent availability.', filter:'support' },
          { id:'dose', label:'Dose vs compound', description:'Dose fields appear only when another measured dose of the same intervention and context is available.', filter:'ordered-axis' },
          { id:'provenance', label:'Chemical provenance', description:'Scaffold, MOA, and external-pretraining facts remain inspectable free text rather than public task categories.', filter:'provenance' },
          { id:'admission', label:'Admission rule', description:'Random cell splits are removed instead of being relabelled as prediction tasks.', filter:'excluded' },
          { id:'pooled', label:'Pooled compositions', description:'Plural compositions are used only when one reported result irreducibly pools intervention arities.', filter:'pooled' }
        ];
        const filterContexts = (pilot, filter) => {
          if (filter === 'all') return pilot.contexts;
          if (filter === 'support') return pilot.contexts.filter(c => c.target_context_combination_component_support);
          if (filter === 'ordered-axis') return pilot.contexts.filter(c => c.dose_generalization || c.time_generalization);
          if (filter === 'provenance') return pilot.contexts.filter(c => c.split_provenance || c.external_training_provenance);
          if (filter === 'pooled') return pilot.contexts.filter(c => c.composition_reporting === 'pooled');
          return [];
        };
        const state = (pilot, filter) => ({ filter, contexts:filterContexts(pilot, filter), excluded:filter === 'excluded' ? pilot.ledger.filter(x => x.action === 'exclude') : [] });
        return { scenarios, state };
      })();

      const filters = [ ['all','All contexts'], ['support','Combination support'], ['ordered-axis','Dose / time'], ['provenance','Free-text provenance'], ['pooled','Pooled compositions'], ['excluded','Excluded'] ];
      let currentFilter = 'all';
      const pretty = value => typeof value === 'string' ? value : JSON.stringify(value);
      function render() {
        const state = TaxonomyPrototype.state(PILOT, currentFilter);
        document.querySelectorAll('#filters button').forEach(b => b.classList.toggle('active', b.dataset.filter === currentFilter));
        document.getElementById('state-summary').textContent = currentFilter === 'excluded' ? `${state.excluded.length} source contexts fail the admission invariant.` : `${state.contexts.length} prototype contexts in this view.`;
        const items = currentFilter === 'excluded' ? state.excluded : state.contexts;
        document.getElementById('cards').innerHTML = items.map(item => {
          if (currentFilter === 'excluded') return `<article class="card"><h3>${item.source_record} / ${item.source_context_id}</h3><dl><dt>Action</dt><dd class="notice">excluded</dd><dt>Reason</dt><dd>${item.rationale}</dd></dl></article>`;
          const fields = [['Source',`${item.source_record} / ${item.source_context_ids.join(', ')}`],['Datasets',item.datasets],['Compositions',item.intervention_compositions],['Target-context data',item.target_context_data],['Component support',item.target_context_combination_component_support],['Dose',item.dose_generalization],['Time',item.time_generalization],['Split provenance',item.split_provenance],['External training',item.external_training_provenance]].filter(([,v]) => v !== undefined);
          return `<article class="card"><h3>${item.id}</h3><dl>${fields.map(([k,v])=>`<dt>${k}</dt><dd>${pretty(v)}</dd>`).join('')}</dl></article>`;
        }).join('');
      }
      const filterNode = document.getElementById('filters');
      filters.forEach(([id,label]) => { const b=document.createElement('button'); b.textContent=label; b.dataset.filter=id; b.onclick=()=>{currentFilter=id;render()}; filterNode.appendChild(b); });
      const tabs = document.getElementById('scenario-tabs');
      TaxonomyPrototype.scenarios.forEach((s,index) => { const b=document.createElement('button'); b.textContent=s.label; b.onclick=()=>{currentFilter=s.filter;render();document.getElementById('scenario').innerHTML=`<p>${s.description}</p><button id="scenario-step">Show this state above</button>`;document.getElementById('scenario-step').onclick=()=>document.querySelector('.state').scrollIntoView()}; tabs.appendChild(b); if(index===0)b.click(); });
      render();
    </script></body></html>
  HTML
end

config = YAML.load_file(CONFIG_PATH)
contexts, ledger, source_count = build_prototype(config)

if ARGV.include?("--write")
  dump_yaml(CONTEXTS_PATH, "contexts", contexts)
  dump_yaml(LEDGER_PATH, "migration_ledger", ledger)
  File.write(HTML_PATH, html_document(contexts, ledger, source_count))
end

puts "Validated #{config.fetch('papers').length} papers, #{source_count} source contexts, #{contexts.length} prototype contexts"
action_counts = ledger.each_with_object(Hash.new(0)) { |item, counts| counts[item["action"]] += 1 }
puts "Actions: #{action_counts.sort.to_h}"
puts "Generated artifacts written" if ARGV.include?("--write")
