import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../api/client'
import AdminNavigation from '../components/AdminNavigation'
import { CompanyPeriods } from '../components/CompanyNavigation'
import useCompanyResource, { useCompanyAction } from '../features/company/useCompanyResource'
import { operationList } from '../utils/adminOperations'
import { accountPath, filterFinanceAccounts, financeMoney, payoutAmount, validateFinanceAccount, validateFinanceReport } from '../utils/finance'
import DepositWallet from '../components/DepositWallet'

const accountsResponse = (data) => operationList(data)
const send = (path, method, data) => apiRequest(path, { method, body: JSON.stringify(data) })

const CURRENCY_META = {
  ETB: { flag: '🇪🇹', caption: 'Income Summary in ETB' },
  USD: { flag: '🇺🇸', caption: 'Income Summary in USD' },
}

export function OwnershipIncomeReport({ period }) {
  const resource = useCompanyResource('/finance/admin/report', validateFinanceReport)
  const action = useCompanyAction()
  return <section className="panel ownership-report" aria-label="Ownership income report">
    <header className="ownership-banner">
      <span className="ownership-banner-icon" aria-hidden="true">📈</span>
      <div><h2>Ownership &amp; Income</h2><p>Income and account summary</p></div>
      <button disabled={resource.loading || action.busy} onClick={() => action.run(resource.reload)}>
        {resource.loading || action.busy ? 'Loading...' : 'Refresh'}</button>
    </header>
    <p className="ownership-notice"><span className="ownership-notice-check" aria-hidden="true">✓</span>
      Completed income, not all collected cash. Currencies are not combined.</p>
    {resource.loading && <p role="status">Loading ownership reporting...</p>}
    {(resource.error || action.error) && <p role="alert">{resource.error || action.error}</p>}
    {resource.data && !resource.error && Object.entries(resource.data.reports).map(([currency, periods]) => {
      const report = periods[period]
      const meta = CURRENCY_META[currency] || { flag: '', caption: `Income Summary in ${currency}` }
      return <article className="ownership-currency" key={currency}>
        <header className="ownership-currency-header">
          <span className="ownership-currency-badge" aria-hidden="true">$</span>
          <div><h3>{currency}</h3><p>{meta.caption}</p></div>
          <span className="ownership-currency-flag" aria-hidden="true">{meta.flag}</span>
        </header>
        <dl className="ownership-rows">{[
          ['💰', 'AdduGenet total income', report.adduGenetIncome],
          ['🚗', 'AdduGenet-owned sales & driving', report.ownedIncome],
          ['🌐', 'Independent platform fees', report.platformFees],
          ['🔧', 'Service fulfillment (AdduGenet)', report.serviceIncome],
          ['👥', "Independent operators' net income", report.independentIncome],
          ['📄', 'Unassigned income (admin review)', report.unallocatedIncome],
        ].map(([icon, label, value]) => <div key={label}>
          <dt><span aria-hidden="true">{icon}</span>{label}:</dt><dd>{financeMoney(value, currency)}</dd></div>)}</dl>
        <dl className="ownership-rows ownership-categories">{Object.entries(report.categories).map(([category, values]) =>
          <div key={category}><dt><span aria-hidden="true">{{ products: '📦', delivery: '🚚', rides: '🏍️', services: '⚙️' }[category] || '🏷️'}</span>{category}:</dt>
            <dd>AdduGenet {financeMoney(values.adduGenetIncome, currency)} / Independent {financeMoney(values.independentIncome, currency)}</dd></div>)}</dl>
      </article>
    })}
    <p className="ownership-transfer-note"><span aria-hidden="true">ℹ️</span>
      Automatic transfers unavailable: no payout provider is connected.</p>
    <Link className="solid-button" to="/admin/income">Stores &amp; drivers: income, fees &amp; payout access</Link>
  </section>
}

export default function FinancePage({ admin = false, kind: selfKind, embedded = false }) {
  const { kind: routeKind, accountId = 'me' } = useParams()
  const kind = routeKind || selfKind
  return <section className={`page-stack admin-console${kind === 'store' ? ' store-income-page' : ''}`}>
    {!embedded && (admin ? <AdminNavigation /> : <Link to="/profile">Back to account</Link>)}
    {kind ? <AccountIncome key={`${kind}:${accountId}`} kind={kind} accountId={accountId} admin={admin} /> : <IncomeAccounts />}
  </section>
}

function IncomeAccounts() {
  const resource = useCompanyResource('/finance/admin/accounts', accountsResponse)
  const action = useCompanyAction()
  const [filter, setFilter] = useState('all')
  const [kind, setKind] = useState('all')
  const [search, setSearch] = useState('')
  const accounts = resource.data && filterFinanceAccounts(resource.data, { kind, ownership: filter, search })
  return <section className="partner-accounts">
    <header className="partner-heading"><div><h1>Partners &amp; accounts</h1>
      <p>Manage stores, drivers and business owners</p></div>
      <button disabled={resource.loading || action.busy} onClick={() => action.run(resource.reload)}>Refresh accounts</button></header>
    <Feedback resource={resource} action={action} />
    {resource.data && !resource.error && <div className="partner-stats">
      {[['Total accounts', resource.data.length], ['Approved', resource.data.filter((item) => item.approvalStatus === 'approved').length],
        ['Pending review', resource.data.filter((item) => item.approvalStatus === 'pending').length],
        ['Denied', resource.data.filter((item) => item.approvalStatus === 'denied').length]].map(([label, count]) =>
        <div className="partner-stat" key={label}><strong>{count}</strong><span>{label}</span></div>)}
    </div>}
    <div className="panel partner-controls"><h2>Account management</h2>
    <div className="form-grid">
      <label>Ownership<select value={filter} onChange={(event) => setFilter(event.target.value)}>
        <option value="all">All accounts</option><option value="owned">AdduGenet-owned</option><option value="independent">Independent</option>
      </select></label>
      <label>Account type<select value={kind} onChange={(event) => setKind(event.target.value)}>
        <option value="all">All types</option><option value="store">Stores / owners</option><option value="driver">Drivers</option>
      </select></label>
      <label>Search accounts<input type="search" placeholder="Name, email or account ID" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
    </div><p>Account-level eligibility does not guarantee an available balance or completed verification.</p></div>
    {!resource.error && accounts?.length === 0 && <p>No matching accounts.</p>}
    {!resource.error && accounts?.map((account) => <article className="partner-card" key={`${account.kind}:${account._id}`}>
      <div className="partner-card-heading"><h2>{account.name}</h2>
        <span className={`partner-badge partner-badge-${account.approvalStatus}`}>{account.approvalStatus || 'Unknown'}</span></div>
      {account.isSuspended && <p role="status">Account suspended</p>}
      <p>{account.kind === 'store' ? 'Store' : 'Driver'} · {account.isCompanyOwned ? 'AdduGenet-owned' : 'Independent'}</p>
      <p>Account ID: {account._id}</p>
      <p>Account holder: {account.owner?.name || 'No linked user'} {account.owner?.email}</p>
      <div className="partner-eligibility"><strong>Payout eligibility: {account.payoutEligibility ? account.payoutEligibility.eligible ? 'Enabled' : 'Disabled' : 'Unavailable'}</strong>
        {account.payoutEligibility?.reason && <p>{account.payoutEligibility.reason}</p>}</div>
      <div className="partner-actions">
        <Link className="solid-button partner-dashboard" to={`/admin/accounts/${account.kind}/${account._id}`}>Open dashboard</Link>
        <PartnerActions account={account} reload={resource.reload} />
      </div>
    </article>)}
  </section>
}

function PartnerActions({ account, reload }) {
  const action = useCompanyAction()
  const [reasonAction, setReasonAction] = useState('')
  const [reason, setReason] = useState('')
  const [events, setEvents] = useState(null)
  const path = `/finance/accounts/${account.kind}/${encodeURIComponent(account._id)}`
  const access = (value, message = '') => {
    if (!window.confirm(`${value === 'reinstate' ? 'Reactivate' : value} ${account.name}?`)) return
    action.run(async () => {
      const result = await send(`${path}/access`, 'PUT', { action: value, reason: message })
      if (String(result?.account?._id) !== String(account._id)) throw new Error('The server did not confirm the account change. Refresh before retrying.')
      setReasonAction('')
      setReason('')
      setEvents(null)
      await reload()
    }, 'Account updated.')
  }
  return <details className="partner-action-menu">
    <summary aria-label={`Actions for ${account.name}`}>Actions</summary>
    <Link to={`/admin/accounts/${account.kind}/${account._id}`} state={{ view: 'profile' }}>View profile</Link>
    <Link to={`/admin/accounts/${account.kind}/${account._id}`} state={{ view: 'income' }}>Ownership &amp; payout settings</Link>
    <Link to={`/admin/accounts/${account.kind}/${account._id}`} state={{ view: 'notify' }}>Send notification</Link>
    <Feedback action={action} />
    <div className="partner-menu-buttons">
      {account.approvalStatus !== 'approved' && <button disabled={action.busy} onClick={() => access('approve')}>Approve</button>}
      {account.approvalStatus !== 'denied' && <button disabled={action.busy} onClick={() => { setReason(''); setReasonAction('deny') }}>Reject</button>}
      {account.approvalStatus === 'denied' && <button disabled={action.busy} onClick={() => access('recover')}>Restore to pending</button>}
      {account.isSuspended
        ? <button disabled={action.busy} onClick={() => access('reinstate')}>Reactivate</button>
        : <button disabled={action.busy} onClick={() => { setReason(''); setReasonAction('suspend') }}>Suspend</button>}
      <button disabled={action.busy} onClick={() => action.run(async () => {
        const result = await apiRequest(`${path}/audit`)
        if (!Array.isArray(result.events) || result.events.some((event) => !event?._id || !event.action || !event.createdAt || !event.before || !event.after)) {
          throw new Error('The server returned invalid account history.')
        }
        setEvents(result.events)
      })}>View account history</button>
    </div>
    {reasonAction && <form onSubmit={(event) => {
      event.preventDefault()
      if (!reason.trim()) return
      access(reasonAction, reason.trim())
    }}>
      <label>{reasonAction === 'deny' ? 'Rejection reason (admins only)' : 'Suspension reason'}
        <textarea required maxLength={2000} value={reason} onChange={(event) => setReason(event.target.value)} /></label>
      <button disabled={action.busy}>Confirm {reasonAction === 'deny' ? 'rejection' : 'suspension'}</button>
      <button type="button" onClick={() => setReasonAction('')}>Cancel</button>
    </form>}
    {events && <section><h3>Account history</h3>
      <p>Showing up to 200 recorded changes; older changes made before audit logging are unavailable.</p>
      {!events.length && <p>No recorded changes.</p>}
      {events.map((event) => <div key={event._id} className="partner-history">
        <strong>{event.action}</strong> · {new Date(event.createdAt).toLocaleString()} · {event.actor?.name || event.actor?._id || 'Unknown admin'}
        {event.reason && <p>Reason: {event.reason}</p>}
        <p>Approval: {event.before.approvalStatus ?? 'Not recorded'} → {event.after.approvalStatus ?? 'Not recorded'}; suspended: {String(event.before.isSuspended ?? 'Not recorded')} → {String(event.after.isSuspended ?? 'Not recorded')}; company-owned: {String(event.before.isCompanyOwned ?? 'Not recorded')} → {String(event.after.isCompanyOwned ?? 'Not recorded')}; payout access: {String(event.before.payoutsEnabled ?? 'Not recorded')} → {String(event.after.payoutsEnabled ?? 'Not recorded')}</p>
      </div>)}
    </section>}
  </details>
}

function Feedback({ resource, action }) {
  return <>
    {resource?.loading && <p role="status">Loading financial data...</p>}
    {(resource?.error || action.error) && <p role="alert">{resource?.error || action.error}</p>}
    {action.notice && <p role="status">{action.notice}</p>}
  </>
}

function AccountIncome({ kind, accountId, admin }) {
  const navigate = useNavigate()
  const path = accountPath(kind, accountId)
  const resource = useCompanyResource(path, validateFinanceAccount)
  const action = useCompanyAction()
  const [currency, setCurrency] = useState('ETB')
  const [period, setPeriod] = useState('weekly')
  const [amount, setAmount] = useState('')
  const request = useRef(null)
  const data = resource.data
  const balance = data?.balances.find((item) => item.currency === currency)
  const summary = data?.periods[period][currency]
  return <>
    {admin && <Link to="/admin/income">All income accounts</Link>}
    {kind === 'store' ? <header className="income-page-heading"><p className="income-eyebrow">Store finances</p>
      <h1>Store Income & Payouts</h1><p>{data?.account.name || 'Account income'}</p></header> :
      <h1>{data?.account.name || 'Account income'}: income & payouts</h1>}
    {admin && data && <Link to={`/admin/accounts/${kind}/${data.account._id}`}>Open full business dashboard & notifications</Link>}
    <Feedback resource={resource} action={action} />
    <button className={kind === 'store' ? 'solid-button income-refresh' : undefined} disabled={resource.loading || action.busy} onClick={() => action.run(resource.reload)}>Refresh income</button>
    {data && !resource.error && <>
      <p>{data.account.isCompanyOwned ? 'AdduGenet-owned: income belongs to AdduGenet.' : 'Independent: income after platform fees.'}</p>
      <DepositWallet key={`${data.account._id}:${JSON.stringify(data.account.depositPolicy)}:${data.wallet.enabled}`}
        wallet={data.wallet} account={data.account} path={path} admin={admin} reload={resource.reload} />
      {data.locations.length > 1 && <label>Store location<select value={data.account._id} disabled={action.busy}
        onChange={(event) => navigate(`/income/store/${event.target.value}`)}>
        {data.locations.map((location) => <option key={location._id} value={location._id}>{location.name}</option>)}
      </select></label>}
      <div className={kind === 'store' ? 'income-controls' : undefined}>
      <label>Currency<select value={currency} onChange={(event) => setCurrency(event.target.value)}>
        <option>ETB</option><option>USD</option>
      </select></label>
      <CompanyPeriods value={period} onChange={setPeriod} />
      </div>
      <article className="panel"><IncomeHeading store={kind === 'store'} title="Selected period" />
        {kind === 'store' ? <dl className="income-summary">
          {[['Gross completed income', summary.gross, '#059669'], ['AdduGenet allocation', summary.adduGenetIncome, '#2563eb'],
            ['Independent net income', summary.independentIncome, '#9333ea']].map(([label, value, color]) =>
            <div key={label}><dt><IncomeIcon color={color} />{label}</dt><dd>{financeMoney(value, currency)}</dd></div>)}
        </dl> : <>
          <p>Gross completed income: {financeMoney(summary.gross, currency)}</p>
          <p>AdduGenet allocation: {financeMoney(summary.adduGenetIncome, currency)}</p>
          <p>Independent net income: {financeMoney(summary.independentIncome, currency)}</p>
        </>}
        {Object.entries(summary.categories).map(([category, values]) => <p key={category}>
          {category}: gross {financeMoney(values.gross, currency)} / net {financeMoney(values.independentIncome, currency)}
        </p>)}
      </article>
      <article className="panel income-balance"><IncomeHeading store={kind === 'store'} title="Lifetime collected balance" dark />
        <dl className="admin-data-rows">{[
          ['Net earned', balance.totalEarned], ['Collected for payout', balance.collected],
          ['Paid out', balance.paidOut], ['Reserved payouts', balance.pending], ['Available to request', balance.available],
          ['Cash collections (manual reconciliation; excluded)', balance.cashReceived],
        ].map(([label, value], index) => <div key={label}><dt>{kind === 'store' && <IncomeIcon color={['#059669', '#2563eb', '#9333ea', '#d97706', '#15803d', '#52617b'][index]} />}{label}</dt><dd>{financeMoney(value, currency)}</dd></div>)}</dl>
        {balance.shortfall > 0 && <p role="alert">Refund/adjustment shortfall: {financeMoney(balance.shortfall, currency)}. Admin review required.</p>}
        <p>{data.schedule}</p><p>Only completed, confirmed collected non-cash income is payable, after fees, refunds and paid/reserved payouts. Cash requires manual reconciliation. Requests above available funds enter unreserved admin review.</p>
        <p>Payout eligibility: {data.account.payoutEligibility ? data.account.payoutEligibility.eligible ? 'enabled' : data.account.payoutEligibility.reason : 'unavailable; refresh after updating the server'}.</p>
        {kind === 'store' && <h3>Request a manual payout</h3>}
        <form onSubmit={(event) => {
          event.preventDefault()
          if (!window.confirm(`Request ${currency} ${amount} for manual admin payment? Above-balance requests enter unreserved admin review. No automatic transfer will occur.`)) return
          action.run(async () => {
            const value = payoutAmount(amount)
            const signature = `${accountId}:${currency}:${value}`
            if (request.current?.signature !== signature) request.current = { signature, key: crypto.randomUUID() }
            await send(`${path}/payouts`, 'POST', { amount: value, currency, requestKey: request.current.key })
            request.current = null
            setAmount('')
            await resource.reload()
          }, 'Payment request submitted. Review payout history for status. No funds transferred.')
        }}><fieldset disabled={action.busy || resource.loading || !data.account.payoutEligibility?.eligible}>
          <label>Payment amount<input required type="number" step="0.01" min="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} /></label>
          <button className="solid-button">{admin ? 'Reserve manual payout' : 'Request early payment'}</button>
        </fieldset></form>
        {admin && <Link to="/admin/operations/payouts">Review, reject or confirm manual payments</Link>}
      </article>
      {admin && <FinanceSettings key={`${data.account._id}:${data.account.isCompanyOwned}:${data.account.payoutsEnabled}:${JSON.stringify(data.account.financeFees)}`}
        account={data.account} path={path} reload={resource.reload} />}
      {kind === 'store' && <article className="panel"><IncomeHeading store title="Products & inventory" />
        {!data.products.length && !data.inventory.length && <p>No products for this store.</p>}
        {data.products.map((product) => <ProductEditor key={product._id} product={product} admin={admin} reload={resource.reload} />)}
        {data.inventory.map((stock) => <InventoryEditor key={`${stock._id}:${stock.price}:${stock.countInStock}:${stock.minStock}`} stock={stock} admin={admin} storeId={data.account._id} reload={resource.reload} />)}
      </article>}
      <article className="panel"><IncomeHeading store={kind === 'store'} title="Recent payouts" />
        {data.payouts.filter((payout) => payout.currency === currency).map((payout) => <div className="order-card" key={payout._id}>
          {kind === 'store' ? <div className="income-payout-heading"><strong>{financeMoney(payout.amount, currency)}</strong>
            <span className="income-status">{payout.status}</span><p>{payout.payoutType}</p></div> :
            <p>{payout.payoutType}: {financeMoney(payout.amount, currency)} - {payout.status}</p>}
          <p>{new Date(payout.dateRequested).toLocaleString()} {payout.reference}</p>
          {payout.adminNotes && <p>{payout.adminNotes}</p>}
        </div>)}
      </article>
      <article className="panel"><IncomeHeading store={kind === 'store'} title="Recent completed transactions" />
        {data.entries.filter((entry) => entry.currency === currency).map((entry) => <div className="order-card" key={entry._id}>
          <h3>{entry.category} #{String(entry.sourceId).slice(-6)} - {entry.ownership}</h3>
          <p>Gross {financeMoney(entry.grossMinor / 100, currency)} / AdduGenet {financeMoney(entry.platformMinor / 100, currency)} / Net {financeMoney(entry.netMinor / 100, currency)}</p>
          <p>{entry.voided ? 'Refund/cancellation adjustment' : entry.collected ? 'Collected' : 'Awaiting collection'} - {new Date(entry.completedAt).toLocaleString()}</p>
        </div>)}
      </article>
    </>}
  </>
}

function IncomeIcon({ color = '#d97706' }) {
  return <svg className="income-icon" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 20V12h3v8 M10 20V8h3v12 M16 20V4h3v16" />
  </svg>
}

function IncomeHeading({ title, store = false, dark = false }) {
  return store ? <div className={`income-section-heading${dark ? ' income-dark-heading' : ''}`}>
    <IncomeIcon color={dark ? '#ffd400' : '#d97706'} /><h2>{title}</h2>
  </div> : <h2>{title}</h2>
}

function FinanceSettings({ account, path, reload }) {
  const [owned, setOwned] = useState(account.isCompanyOwned)
  const [enabled, setEnabled] = useState(account.payoutsEnabled)
  const [fees, setFees] = useState(account.financeFees)
  const action = useCompanyAction()
  return <article className="panel"><h2>Admin ownership, fees & payout access</h2>
    <Feedback action={action} />
    <form onSubmit={(event) => {
      event.preventDefault()
      if (!window.confirm('Save ownership, platform fees and payout access? This affects future completions, not existing allocations.')) return
      action.run(async () => {
        const result = await send(`${path}/settings`, 'PUT', {
          isCompanyOwned: owned, payoutsEnabled: enabled,
          financeFees: Object.fromEntries(Object.entries(fees).map(([category, fee]) => [category, { type: fee.type, value: Number(fee.value) }])),
        })
        if (result.notification?.error) throw new Error(`Settings saved, but notification failed: ${result.notification.error}`)
        await reload()
      }, 'Ownership, fees and payout access saved.')
    }}><fieldset disabled={action.busy}>
      <label><input type="checkbox" checked={owned} onChange={(event) => setOwned(event.target.checked)} />AdduGenet-owned</label>
      <label><input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />Enable payout requests</label>
      {Object.entries(fees).map(([category, fee]) => <div className="form-grid" key={category}>
        <label>{category} fee type<select value={fee.type} onChange={(event) => setFees((current) => ({ ...current, [category]: { ...fee, type: event.target.value } }))}>
          <option value="percent">Percent</option><option value="fixed">Fixed per transaction (transaction currency)</option>
        </select></label>
        <label>{category} fee value<input required type="number" min="0" max={fee.type === 'percent' ? 100 : undefined} step="0.01" value={fee.value}
          onChange={(event) => setFees((current) => ({ ...current, [category]: { ...fee, value: event.target.value } }))} /></label>
      </div>)}
      <p>The payout setting is effective only for approved, independent, non-suspended accounts. Owned income goes entirely to AdduGenet. Independent fees cannot exceed the transaction amount. No payout provider is connected.</p>
      <button className="solid-button">Save financial settings</button>
    </fieldset></form>
  </article>
}

export function ProductEditor({ product, admin, reload }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: product.name, description: product.description || '', brand: product.brand || '', price: product.price, countInStock: product.countInStock })
  const action = useCompanyAction()
  return <article className="order-card"><h3>{product.name}</h3><p>Catalog price: {product.price} / Stock: {product.countInStock}</p>
    <Feedback action={action} />
    {admin && <button disabled={action.busy} onClick={() => {
      if (!editing) setForm({ name: product.name, description: product.description || '', brand: product.brand || '', price: product.price, countInStock: product.countInStock })
      setEditing((current) => !current)
    }}>{editing ? 'Cancel edit' : 'Edit product details & notify owner'}</button>}
    {editing && <form onSubmit={(event) => {
      event.preventDefault()
      action.run(async () => {
        const result = await apiRequest(`/products/${encodeURIComponent(product._id)}`, { method: 'PUT',
          body: JSON.stringify({ ...form, price: Number(form.price), countInStock: Number(form.countInStock), category: product.category?._id || product.category }) })
        if (result.notificationWarnings?.length) throw new Error('Product saved, but owner notification failed. Notify the owner manually.')
        setEditing(false)
        await reload()
      }, 'Product updated; linked owners notified.')
    }}><fieldset disabled={action.busy}><div className="form-grid">
      {Object.entries(form).map(([field, value]) => <label key={field}>{field}<input required={['name', 'price', 'countInStock'].includes(field)} value={value}
        type={['price', 'countInStock'].includes(field) ? 'number' : 'text'} min={['price', 'countInStock'].includes(field) ? 0 : undefined}
        step={field === 'price' ? '0.01' : field === 'countInStock' ? '1' : undefined}
        onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))} /></label>)}
    </div><button className="solid-button">Save product</button></fieldset></form>}
  </article>
}

function InventoryEditor({ stock, storeId, admin, reload }) {
  const [form, setForm] = useState({ price: stock.price, countInStock: stock.countInStock, minStock: stock.minStock })
  const action = useCompanyAction()
  return <article className="order-card"><h3>{stock.product?.name || 'Unavailable product'}</h3>
    <p>Store price: {stock.price} / Stock: {stock.countInStock} / Reserved: {stock.reserved}</p>
    <Feedback action={action} />
    {admin && stock.product && <>
      <details><summary>Edit shared catalog details</summary><ProductEditor product={stock.product} admin reload={reload} /></details>
      <form onSubmit={(event) => {
        event.preventDefault()
        action.run(async () => {
          const result = await send(`/finance/accounts/store/${storeId}/inventory/${stock.product._id}`, 'PUT',
            Object.fromEntries(Object.entries(form).map(([key, value]) => [key, Number(value)])))
          if (result.notification?.error) throw new Error(`Inventory saved, but owner notification failed: ${result.notification.error}`)
          await reload()
        }, 'Store inventory updated; owner notified.')
      }}><fieldset disabled={action.busy}><div className="form-grid">
        {Object.entries(form).map(([field, value]) => <label key={field}>{field}<input required type="number" min={field === 'countInStock' ? stock.reserved : 0}
          step={field === 'price' ? '0.01' : '1'} value={value} onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))} /></label>)}
      </div><button className="solid-button">Save store price & stock</button></fieldset></form>
    </>}
  </article>
}
