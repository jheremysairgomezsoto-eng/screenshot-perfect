import { describe, expect, it } from "vitest";

import { toCsv } from "@/lib/admin-data";

describe("Exportación a CSV", () => {
  it("incluye fecha, origen y estado, y protege comillas y comas", () => {
    const csv = toCsv("pedidos", [
      {
        id: "1",
        createdAt: "2026-12-21T16:00:00Z",
        origin: "web_carrito",
        status: "nuevo",
        cells: ['Ana "La Tía"', "Amarilis", "Jr. Lima 100, int. 2", "2 x Tradicional", "2", "30"],
      },
    ]);
    const [header, row] = csv.replace("\uFEFF", "").split("\r\n");
    expect(header).toContain('"Fecha","Origen","Estado","Cliente"');
    expect(row).toContain('"web_carrito","nuevo","Ana ""La Tía"""');
    expect(row).toContain('"Jr. Lima 100, int. 2"');
  });
});
