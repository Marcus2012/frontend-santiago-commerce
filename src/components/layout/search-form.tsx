import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function SearchForm({
  className,
  query = "",
  id = "header-search",
}: {
  className?: string;
  query?: string;
  id?: string;
}) {
  return (
    <search className={className}>
      <form action="/buscar" method="get">
        <label htmlFor={id} className="sr-only">
          Buscar en el catálogo
        </label>
        <div className="search-field">
          <Input
            id={id}
            name="q"
            type="search"
            defaultValue={query}
            maxLength={120}
            enterKeyHint="search"
            autoCorrect="off"
            spellCheck={false}
            placeholder="¿Qué estás buscando?"
            className="rounded-none border-0 bg-transparent shadow-none"
          />
          <button
            type="submit"
            aria-label="Buscar productos"
            className="search-submit"
          >
            <Search size={19} aria-hidden="true" />
          </button>
        </div>
      </form>
    </search>
  );
}
