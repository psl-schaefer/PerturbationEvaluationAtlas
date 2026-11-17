# Top-K overlap

When observed and predicted rankings each produce a set of exactly $K$ items,

$$
\operatorname{Overlap@K}(A_K,B_K)=\frac{|A_K\cap B_K|}{K}.
$$

For equal-size sets, this is simultaneously precision and recall. Reporting the raw intersection count differs only by the constant factor $K$ when $K$ is fixed.

## Interpretation

Top-K overlap evaluates membership recovery, not agreement within the ordering of the selected prefix or effect-size accuracy.

## Practical considerations

- Distinguish independently selected top-K sets from precision@K against a truth set of another size.
- State how ties at the K boundary are handled.
- Record the ranking statistic, direction convention, and whether up- and down-regulated genes are pooled or evaluated separately.
- The choice of K defines an implicit validation budget and can change the scientific question.

## Related evaluation components

[Differential-expression metrics](#/framework/differential-expression-metrics) and [feature selection](#/framework/feature-selection).
