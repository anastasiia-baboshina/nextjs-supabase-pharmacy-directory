export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-4xl space-y-1 px-4 py-6 text-xs text-faint">
        <p>
          <strong>Demo project.</strong> Not an official NHS service and not medical advice. Check opening times with the
          pharmacy.
        </p>
        <p>
          Contains public sector information from the NHS Organisation Data Service, licensed under the{" "}
          <a className="underline" href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">
            Open Government Licence v3.0
          </a>
          . Opening hours ©{" "}
          <a className="underline" href="https://www.openstreetmap.org/copyright">
            OpenStreetMap contributors
          </a>{" "}
          (ODbL), available for about one in five pharmacies. Postcode lookups by postcodes.io.
        </p>
      </div>
    </footer>
  );
}
