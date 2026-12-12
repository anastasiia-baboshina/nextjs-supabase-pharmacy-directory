import { Separator } from "./ui/separator";

const link = "underline underline-offset-4 hover:text-foreground";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-muted/40 pb-20 md:pb-0">
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-8 text-sm text-muted-foreground">
        <p>
          <strong className="text-foreground">Demo project.</strong> Not an official NHS service and not medical advice. Check opening times with the pharmacy.
        </p>
        <Separator />
        <p className="max-w-3xl text-xs leading-relaxed">
          Contains public sector information from the NHS Organisation Data Service, licensed under the{" "}
          <a className={link} href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">
            Open Government Licence v3.0
          </a>
          . Opening hours ©{" "}
          <a className={link} href="https://www.openstreetmap.org/copyright">
            OpenStreetMap contributors
          </a>{" "}
          (ODbL), available for about one in five pharmacies. Postcode lookups by postcodes.io.
        </p>
      </div>
    </footer>
  );
}
