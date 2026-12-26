import { EtsyWorkbookCard } from './EtsyCta'

export function Overview() {
  return (
    <>
      <section className="panel overview no-print" id="overview">
        <h2>Concrete yardage and flatwork quotes, from the truck to the customer</h2>
        <p>
          YardCraft is a job-site estimator for small concrete contractors and DIYers. Add slabs,
          driveways, footings, walls, sonotubes, and stairs, then read live square footage, cubic
          yards, waste, truckloads, bag counts, rebar, mesh, and gravel. Turn the same takeoff into
          a branded customer quote you can print, save as PDF, or text.
        </p>
        <ul>
          <li>Multi-section pours with thickened-edge slabs and stair landings</li>
          <li>Quarter-yard ready-mix rounding and short-load truck warnings</li>
          <li>60 lb and 80 lb bag equivalents for small pours</li>
          <li>On-device saved estimates — no account required</li>
        </ul>
      </section>

      <div className="offer-grid no-print" id="templates">
        <EtsyWorkbookCard />
        <section className="panel pro no-print" id="pro">
          <p className="eyebrow">Pro Plan</p>
          <h2>$19/mo — Coming Soon</h2>
          <p>
            Pro will add crew sharing, saved customer books, and extra quote branding. This preview
            stays free on your device. There is no checkout yet.
          </p>
          <ul>
            <li>Shared estimate history across phones</li>
            <li>Logo upload on printed quotes</li>
            <li>CSV export of job takeoffs</li>
          </ul>
          <p className="coming-soon">Coming soon</p>
        </section>
      </div>
    </>
  )
}
