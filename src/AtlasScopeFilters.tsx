import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { interventionLabel, targetContextDataLabel } from './model'
import type { Dataset } from './types'
import './AtlasScopeFilters.css'

type MenuKey = 'interventions' | 'datasets' | 'target-context'

interface AtlasScopeFiltersProps {
  interventionOptions: string[]
  selectedInterventions: Set<string>
  onToggleIntervention: (value: string) => void
  onSelectAllInterventions: () => void
  onSelectNoneInterventions: () => void
  datasets: Dataset[]
  selectedDatasetIds: Set<string>
  onToggleDataset: (value: string) => void
  onSelectAllDatasets: () => void
  onSelectNoneDatasets: () => void
  targetContextOptions: string[]
  selectedTargetContexts: Set<string>
  onToggleTargetContext: (value: string) => void
  onSelectAllTargetContexts: () => void
  onSelectNoneTargetContexts: () => void
}

function SelectionActions({
  selectedCount, totalCount, onSelectAll, onSelectNone,
}: {
  selectedCount: number
  totalCount: number
  onSelectAll: () => void
  onSelectNone: () => void
}) {
  return <div className="asf-selection-actions">
    <span>{selectedCount} of {totalCount} selected</span>
    <div className="asf-selection-buttons">
      <button type="button" disabled={totalCount === 0 || selectedCount === totalCount} onClick={onSelectAll}>Select all</button>
      <button type="button" disabled={selectedCount === 0} onClick={onSelectNone}>Select none</button>
    </div>
  </div>
}

function CheckOption({
  checked, children, disabled = false, onChange,
}: {
  checked: boolean
  children: ReactNode
  disabled?: boolean
  onChange: () => void
}) {
  return <label className={`asf-option ${disabled ? 'is-disabled' : ''}`}>
    <input type="checkbox" checked={checked} disabled={disabled} onChange={onChange} />
    <span>{children}</span>
  </label>
}

function FilterMenu({
  id, label, value, description, open, onToggle, onClose, children,
}: {
  id: MenuKey
  label: string
  value: string
  description: string
  open: boolean
  onToggle: () => void
  onClose: () => void
  children: ReactNode
}) {
  const popoverId = `atlas-scope-${id}`
  return <div className={`asf-menu asf-menu-${id} ${open ? 'is-open' : ''}`}>
    <button
      className="asf-menu-trigger" type="button" aria-expanded={open}
      aria-controls={popoverId} onClick={onToggle}
    >
      <span>{label}</span><strong>{value}</strong><i aria-hidden="true">⌄</i>
    </button>
    {open ? <div className="asf-popover" id={popoverId}>
      <header className="asf-popover-header">
        <div><strong>{label}</strong><small>{description}</small></div>
        <button type="button" onClick={onClose}>Done</button>
      </header>
      {children}
    </div> : null}
  </div>
}

export function AtlasScopeFilters({
  interventionOptions, selectedInterventions, onToggleIntervention,
  onSelectAllInterventions, onSelectNoneInterventions,
  datasets, selectedDatasetIds, onToggleDataset, onSelectAllDatasets, onSelectNoneDatasets,
  targetContextOptions, selectedTargetContexts, onToggleTargetContext,
  onSelectAllTargetContexts, onSelectNoneTargetContexts,
}: AtlasScopeFiltersProps) {
  const rootRef = useRef<HTMLElement>(null)
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null)
  const [datasetSearch, setDatasetSearch] = useState('')

  const filteredDatasets = useMemo(() => {
    const query = datasetSearch.trim().toLowerCase()
    if (!query) return datasets
    return datasets.filter((item) =>
      `${item.short_name} ${item.name} ${item.cell_system}`.toLowerCase().includes(query),
    )
  }, [datasets, datasetSearch])

  const selectedTargets = targetContextOptions.filter((value) => selectedTargetContexts.has(value))
  const selectedInterventionLabels = interventionOptions
    .filter((value) => selectedInterventions.has(value))
    .map(interventionLabel)
  const interventionSummary = selectedInterventionLabels.length === 0
    ? 'None selected'
    : selectedInterventionLabels.length === interventionOptions.length && interventionOptions.length > 1
      ? 'All interventions'
      : selectedInterventionLabels.length === 1
        ? selectedInterventionLabels[0]
        : `${selectedInterventionLabels.length} intervention types`
  const datasetSummary = datasets.length === 0
    ? '0 datasets'
    : `${selectedDatasetIds.size} of ${datasets.length} datasets`
  const targetSummary = targetContextOptions.length === 0
    ? 'None available'
    : selectedTargets.length === 0
      ? 'None selected'
      : selectedTargets.length === targetContextOptions.length
        ? 'All target-context data'
        : selectedTargets.length === 1
          ? targetContextDataLabel(selectedTargets[0])
          : `${selectedTargets.length} selected`

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenMenu(null)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  function toggleMenu(menu: MenuKey) {
    setOpenMenu((current) => current === menu ? null : menu)
  }

  return <section ref={rootRef} className="atlas-scope-filters" aria-label="Task filters">
    <div className="asf-dropdown-rail">
      <div className="asf-bar-heading"><span>Task</span><strong>Filters</strong></div>
      <FilterMenu
        id="interventions" label="Interventions" value={interventionSummary}
        description="Filter by intervention composition"
        open={openMenu === 'interventions'} onToggle={() => toggleMenu('interventions')}
        onClose={() => setOpenMenu(null)}
      >
        <SelectionActions
          selectedCount={selectedInterventionLabels.length}
          totalCount={interventionOptions.length}
          onSelectAll={onSelectAllInterventions}
          onSelectNone={onSelectNoneInterventions}
        />
        <div className="asf-option-list">{interventionOptions.map((value) => <CheckOption
          key={value} checked={selectedInterventions.has(value)}
          onChange={() => onToggleIntervention(value)}
        >{interventionLabel(value)}</CheckOption>)}</div>
      </FilterMenu>
      <FilterMenu
        id="datasets" label="Datasets" value={datasetSummary}
        description="All matching datasets are included by default"
        open={openMenu === 'datasets'} onToggle={() => toggleMenu('datasets')}
        onClose={() => setOpenMenu(null)}
      >
        <SelectionActions
          selectedCount={selectedDatasetIds.size}
          totalCount={datasets.length}
          onSelectAll={onSelectAllDatasets}
          onSelectNone={onSelectNoneDatasets}
        />
        <input
          className="asf-search" aria-label="Search matching datasets"
          placeholder="Search matching datasets" value={datasetSearch}
          onChange={(event) => setDatasetSearch(event.target.value)}
        />
        <div className="asf-dataset-options">{filteredDatasets.length
          ? filteredDatasets.map((item) => <CheckOption
            key={item.id} checked={selectedDatasetIds.has(item.id)}
            onChange={() => onToggleDataset(item.id)}
          >
            <strong>{item.short_name}</strong><small>{item.cell_system || item.name}</small>
          </CheckOption>)
          : <p className="asf-empty-options">{datasets.length ? 'No datasets match this search.' : 'Select at least one intervention to see matching datasets.'}</p>}</div>
      </FilterMenu>
      <FilterMenu
        id="target-context" label="Target-context data" value={targetSummary}
        description="Include one target-context option or compare several"
        open={openMenu === 'target-context'} onToggle={() => toggleMenu('target-context')}
        onClose={() => setOpenMenu(null)}
      >
        <SelectionActions
          selectedCount={selectedTargets.length}
          totalCount={targetContextOptions.length}
          onSelectAll={onSelectAllTargetContexts}
          onSelectNone={onSelectNoneTargetContexts}
        />
        <div className="asf-option-list">{targetContextOptions.length
          ? targetContextOptions.map((value) => <CheckOption
            key={value} checked={selectedTargetContexts.has(value)}
            onChange={() => onToggleTargetContext(value)}
          >{targetContextDataLabel(value)}</CheckOption>)
          : <p className="asf-empty-options">Select at least one intervention and dataset to see available target-context options.</p>}</div>
      </FilterMenu>
    </div>
  </section>
}
