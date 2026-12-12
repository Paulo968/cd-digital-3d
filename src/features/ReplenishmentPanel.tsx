import { useMemo, useState, type FormEvent } from 'react'
import {
  planReplenishment,
  replenishmentDate,
  type ReplenishmentNeed,
} from '../domain/replenishment'
import type { WarehouseLocation } from '../domain/warehouse'
import { useDigitalTwinStore } from '../store/digitalTwinStore'
import './replenishment.css'

function PolicyForm({ location }: { location: WarehouseLocation }) {
  const policy = location.pickingPolicy
  const [sku, setSku] = useState(policy?.sku ?? location.sku ?? '')
  const [minimum, setMinimum] = useState(String(policy?.minimum ?? ''))
  const [maximum, setMaximum] = useState(String(policy?.maximum ?? ''))
  const [feedback, setFeedback] = useState('')
  const setPolicy = useDigitalTwinStore((state) => state.setPickingPolicy)

  function save(event: FormEvent) {
    event.preventDefault()
    setFeedback(
      setPolicy(location.address, {
        sku: sku.trim(),
        minimum: Number(minimum),
        maximum: Number(maximum),
      }).message,
    )
  }

  return (
    <form className="form-stack" onSubmit={save}>
      <label className="field">
        <span>SKU fixo</span>
        <input
          value={sku}
          required
          readOnly={location.quantity > 0}
          onChange={(e) => setSku(e.target.value)}
        />
      </label>
      <div className="form-grid">
        <label>
          <span>Mínimo (un.)</span>
          <input
            type="number"
            min="1"
            max={location.capacity}
            required
            value={minimum}
            onChange={(e) => setMinimum(e.target.value)}
          />
        </label>
        <label>
          <span>Máximo (un.)</span>
          <input
            type="number"
            min={Number(minimum) || 1}
            max={location.capacity}
            required
            value={maximum}
            onChange={(e) => setMaximum(e.target.value)}
          />
        </label>
      </div>
      <small>
        Capacidade de {location.address} · {location.capacity} un.
      </small>
      <button className="secondary" type="submit">
        Salvar limites
      </button>
      {policy && (
        <button
          className="secondary"
          type="button"
          onClick={() => {
            const result = setPolicy(location.address)
            if (result.ok) {
              setMinimum('')
              setMaximum('')
              setSku(location.sku ?? '')
            }
            setFeedback(result.message)
          }}
        >
          Remover limites
        </button>
      )}
      <output aria-live="polite">{feedback}</output>
    </form>
  )
}

export function ReplenishmentPanel({
  onLocate,
}: {
  onLocate: (location: WarehouseLocation) => void
}) {
  const locations = useDigitalTwinStore((state) => state.locations)
  const selected = useDigitalTwinStore((state) => state.selectedAddress)
  const confirm = useDigitalTwinStore((state) => state.confirmReplenishment)
  const demo = useDigitalTwinStore((state) => state.dataSource === 'demo')
  const referenceDate = replenishmentDate(demo)
  const needs = useMemo(
    () => planReplenishment(locations, referenceDate),
    [locations, referenceDate],
  )
  const picking = useMemo(
    () => locations.filter((item) => item.zone === 'picking'),
    [locations],
  )
  const [address, setAddress] = useState('')
  const [policyAddress, setPolicyAddress] = useState('')
  const [review, setReview] = useState<ReplenishmentNeed | null>(null)
  const [actor, setActor] = useState('')
  const [feedback, setFeedback] = useState('')
  const active =
    needs.find((need) => need.destination.address === address) ?? needs[0]
  const edit =
    picking.find((bin) => bin.address === policyAddress) ??
    picking.find((bin) => bin.address === selected) ??
    active?.destination ??
    picking[0]
  const configured = picking.filter((bin) => bin.pickingPolicy).length

  function post(event: FormEvent) {
    event.preventDefault()
    if (!review || !actor.trim()) return
    const result = confirm(review, actor.trim())
    setFeedback(
      result.ok
        ? `${review.quantity} un. transferidas de ${review.source!.address} para ${review.destination.address}. Consulte o registro em Rastreabilidade.`
        : result.message,
    )
    setReview(null)
  }

  return (
    <section className="panel-section replenishment">
      <h2>Reabastecimento do picking</h2>
      <p className="muted">
        Endereços abaixo do mínimo, em ordem de prioridade. Cada sugestão usa
        uma origem por vez.
      </p>
      <div className="summary-grid">
        <div>
          <span>Com limites</span>
          <strong>{configured}</strong>
        </div>
        <div>
          <span>Abaixo do mínimo</span>
          <strong>{needs.length}</strong>
        </div>
        <div>
          <span>Com reserva</span>
          <strong>{needs.filter((need) => need.source).length}</strong>
        </div>
      </div>
      {active && (
        <>
          <label className="field">
            <span>Picking prioritário</span>
            <select
              value={active.destination.address}
              onChange={(e) => {
                setAddress(e.target.value)
                setReview(null)
                setFeedback('')
              }}
            >
              {needs.map(({ destination, source }) => (
                <option key={destination.address} value={destination.address}>
                  {destination.address} ·{' '}
                  {destination.quantity === 0
                    ? 'Sem estoque'
                    : destination.quantity + ' un.'}{' '}
                  · {source ? 'Repor' : 'Sem reserva compatível'}
                </option>
              ))}
            </select>
          </label>
          <article className="selected-card">
            <div className="selected-heading">
              <div>
                <span className="eyebrow">Picking · {active.policy.sku}</span>
                <h3>{active.destination.address}</h3>
              </div>
              <button
                className="secondary"
                type="button"
                onClick={() => onLocate(active.destination)}
              >
                Ver picking no 3D
              </button>
            </div>
            <p>
              {active.destination.description ??
                active.source?.description ??
                active.policy.sku}
            </p>
            <dl className="data-grid">
              <div>
                <dt>Saldo</dt>
                <dd>{active.destination.quantity} un.</dd>
              </div>
              <div>
                <dt>Mín. / máx.</dt>
                <dd>
                  {active.policy.minimum} / {active.policy.maximum} un.
                </dd>
              </div>
            </dl>
            {active.source ? (
              <>
                <div className="replenishment-origin">
                  <span className="eyebrow">Reserva de origem</span>
                  <strong>
                    {active.source.address} · {active.quantity} un. para repor
                  </strong>
                  <small>
                    Lote {active.source.lot ?? 'sem identificação'} · Saldo após
                    a reposição no picking:{' '}
                    {active.destination.quantity + active.quantity} un.
                  </small>
                </div>
                <div className="action-stack">
                  <button
                    className="secondary"
                    type="button"
                    onClick={() => onLocate(active.source!)}
                  >
                    Ver reserva no 3D
                  </button>
                  {!review && (
                    <button
                      className="primary"
                      type="button"
                      onClick={() => {
                        setReview(active)
                        setFeedback('')
                      }}
                    >
                      Revisar transferência
                    </button>
                  )}
                </div>
              </>
            ) : (
              <p className="muted">
                Sem reserva compatível disponível para esta sugestão.
              </p>
            )}
          </article>
        </>
      )}
      {!active && (
        <p className="empty-state-box">
          {configured
            ? 'Nenhum picking elegível abaixo do mínimo.'
            : 'Configure os limites de um endereço de picking para acompanhar o saldo.'}
        </p>
      )}
      {review?.source && (
        <form className="form-stack replenishment-review" onSubmit={post}>
          <strong>
            Confirmar {review.quantity} un. de {review.source.address} para{' '}
            {review.destination.address}?
          </strong>
          <label className="field">
            <span>Nome do operador</span>
            <input
              required
              value={actor}
              onChange={(e) => setActor(e.target.value)}
            />
          </label>
          <small>
            A confirmação atualiza o saldo do simulador e registra a
            movimentação.
          </small>
          <button type="submit" className="primary" disabled={!actor.trim()}>
            Confirmar reposição
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => setReview(null)}
          >
            Cancelar
          </button>
        </form>
      )}
      {feedback && (
        <output className="feedback" aria-live="polite">
          {feedback}
        </output>
      )}
      <details className="replenishment-policy">
        <summary>Configurar endereço de picking</summary>
        {edit ? (
          <>
            <label className="field">
              <span>Endereço para configurar</span>
              <select
                value={edit.address}
                onChange={(e) => setPolicyAddress(e.target.value)}
              >
                {picking.map((bin) => (
                  <option key={bin.address}>{bin.address}</option>
                ))}
              </select>
            </label>
            <PolicyForm key={edit.address} location={edit} />
          </>
        ) : (
          <p>O layout atual não tem níveis de picking.</p>
        )}
      </details>
      <small className="muted">
        Posições bloqueadas, em conferência ou com produto vencido ficam fora do
        cálculo. Validades consideradas em{' '}
        {referenceDate.split('-').reverse().join('/')}.
      </small>
    </section>
  )
}
