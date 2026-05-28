interface BarData {
  label: string
  value: number
}

interface Props {
  data: BarData[]
  title: string
}

function formatMonth(yyyyMM: string): string {
  const [year, month] = yyyyMM.split('-')
  const names = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']
  return `${names[parseInt(month) - 1]}/${year.slice(2)}`
}

export function BarChart({ data, title }: Props) {
  const max = Math.max(...data.map(d => d.value), 1)

  return (
    <div className="bg-card rounded-2xl border border-border p-6 shadow-md" data-testid="bar-chart">
      <div className="flex items-center gap-2 mb-5">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      {data.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6" data-testid="chart-empty">
          Sem dados para exibir.
        </p>
      ) : (
        <div className="flex items-end gap-2 h-32" role="img" aria-label={title}>
          {data.map((d) => (
            <div key={d.label} className="flex-1 flex flex-col items-center gap-1.5">
              <span className="text-xs font-semibold text-foreground/70">{d.value}</span>
              <div
                className="w-full rounded-t-md transition-all duration-500"
                style={{
                  height: `${(d.value / max) * 96}px`,
                  minHeight: d.value > 0 ? '4px' : '0',
                  background: 'linear-gradient(to top, #0052FF, #4D7CFF)',
                }}
                aria-label={`${formatMonth(d.label)}: ${d.value}`}
              />
              <span className="text-[11px] text-muted-foreground whitespace-nowrap font-mono">
                {formatMonth(d.label)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
