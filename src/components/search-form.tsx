import { Button } from "./ui/button";
import { CheckboxField } from "./ui/checkbox-field";
import { TextInput } from "./ui/text-input";

export function SearchForm({ defaultValue = "", onlyWithHours = false }: { defaultValue?: string; onlyWithHours?: boolean }) {
  return (
    <form action="/search" method="get" className="flex flex-col gap-2" role="search">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="postcode" className="sr-only">
          UK postcode
        </label>
        <TextInput
          id="postcode"
          name="postcode"
          defaultValue={defaultValue}
          placeholder="Enter a postcode, e.g. M1 1AE"
          autoComplete="postal-code"
          className="flex-1"
          required
        />
        <Button type="submit">Find pharmacies</Button>
      </div>
      <CheckboxField name="hours" value="1" defaultChecked={onlyWithHours} label="Only pharmacies with opening hours" />
    </form>
  );
}
