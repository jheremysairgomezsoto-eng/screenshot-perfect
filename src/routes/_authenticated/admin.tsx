import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Download, Loader2, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import {
  fetchAdminRows,
  fetchAllAdminRows,
  formatDateTime,
  isCurrentUserAdmin,
  TABS,
  toCsv,
  updateAdminStatus,
  type AdminTab,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 50;
const ALL = "todos";
const TAB_IDS = ["pedidos", "cotizaciones", "reclamos"] as const;

const searchSchema = z.object({
  tab: z.string().optional(),
  estado: z.string().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Panel de pedidos | UCHU BATA" },
      { name: "description", content: "Panel privado de pedidos, cotizaciones y reclamos." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Panel de pedidos | UCHU BATA" },
      { property: "og:description", content: "Panel privado de pedidos, cotizaciones y reclamos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user } = Route.useRouteContext();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const queryClient = useQueryClient();

  const tab: AdminTab = TAB_IDS.find((id) => id === search.tab) ?? "pedidos";
  const config = TABS[tab];
  const status = config.statuses.find((s) => s === search.estado) ?? "";
  const query = search.q ?? "";
  const [draft, setDraft] = useState(query);
  const [exporting, setExporting] = useState(false);

  useEffect(() => setDraft(query), [query]);

  const adminQuery = useQuery({
    queryKey: ["admin", "is-admin", user.id],
    queryFn: () => isCurrentUserAdmin(user.id),
  });
  const isAdmin = adminQuery.data === true;

  const filters = { status, search: query };
  const rowsQuery = useInfiniteQuery({
    queryKey: ["admin", "rows", tab, status, query],
    enabled: isAdmin,
    initialPageParam: 0,
    queryFn: ({ pageParam }) => fetchAdminRows(tab, filters, pageParam, pageParam + PAGE_SIZE - 1),
    getNextPageParam: (lastPage, pages) =>
      lastPage.length < PAGE_SIZE ? undefined : pages.reduce((sum, page) => sum + page.length, 0),
  });
  const rows = rowsQuery.data?.pages.flat() ?? [];

  const statusMutation = useMutation({
    mutationFn: (input: { id: string; status: string }) =>
      updateAdminStatus(tab, input.id, input.status),
    onSuccess: async () => {
      toast.success("Estado actualizado");
      await queryClient.invalidateQueries({ queryKey: ["admin", "rows"] });
    },
    onError: () => toast.error("No se pudo cambiar el estado. Inténtalo otra vez."),
  });

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  async function handleExport() {
    setExporting(true);
    try {
      const all = await fetchAllAdminRows(tab, filters);
      const blob = new Blob([toCsv(tab, all)], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `uchu-bata-${tab}-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("No se pudo exportar. Inténtalo otra vez.");
    } finally {
      setExporting(false);
    }
  }

  const header = (
    <header className="border-b border-border">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <Link to="/" className="text-lg font-extrabold tracking-tight">
            UCHU BATA
          </Link>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
        <Button type="button" variant="outline" className="h-11 rounded-full" onClick={handleSignOut}>
          <LogOut aria-hidden="true" />
          Salir
        </Button>
      </div>
    </header>
  );

  if (adminQuery.isPending) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        {header}
        <p role="status" className="p-8 text-center text-muted-foreground">
          Cargando…
        </p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        {header}
        <main className="mx-auto max-w-lg px-4 py-16 text-center">
          <h1 className="text-3xl">Esta cuenta no tiene acceso</h1>
          <p className="mt-4 text-muted-foreground">
            Solo la cuenta administradora puede ver los pedidos. Sal e ingresa con esa cuenta.
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {header}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl sm:text-4xl">Panel</h1>

        <nav aria-label="Secciones del panel" className="mt-6 flex flex-wrap gap-2">
          {TAB_IDS.map((id) => (
            <Link
              key={id}
              to="."
              from={Route.fullPath}
              search={{ tab: id }}
              aria-current={id === tab ? "page" : undefined}
              className={cn(
                "flex h-11 items-center rounded-full border-2 px-5 font-medium",
                id === tab
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:bg-accent",
              )}
            >
              {TABS[id].label}
            </Link>
          ))}
        </nav>

        <form
          className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem_auto_auto] sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            const value = draft.trim();
            void navigate({
              to: ".",
              search: (prev) => {
                const { q: _q, ...rest } = prev;
                return value ? { ...rest, q: value } : rest;
              },
            });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="admin-buscar">{config.searchLabel}</Label>
            <Input
              id="admin-buscar"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className="h-11 border-input text-base md:text-base"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-estado">Estado</Label>
            <Select
              value={status || ALL}
              onValueChange={(value) =>
                void navigate({
                  to: ".",
                  search: (prev) => {
                    const { estado: _estado, ...rest } = prev;
                    return value === ALL ? rest : { ...rest, estado: value };
                  },
                })
              }
            >
              <SelectTrigger id="admin-estado" className="h-11 border-input capitalize">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todos</SelectItem>
                {config.statuses.map((option) => (
                  <SelectItem key={option} value={option} className="capitalize">
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" variant="outline" className="h-11 rounded-full px-6">
            Buscar
          </Button>
          <Button
            type="button"
            className="h-11 rounded-full px-6"
            onClick={handleExport}
            disabled={exporting}
          >
            {exporting ? (
              <Loader2 aria-hidden="true" className="animate-spin" />
            ) : (
              <Download aria-hidden="true" />
            )}
            Exportar CSV
          </Button>
        </form>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
          {rowsQuery.isPending ? (
            <p role="status" className="p-8 text-center text-muted-foreground">
              Cargando registros…
            </p>
          ) : rowsQuery.isError ? (
            <p role="alert" className="p-8 text-center text-destructive">
              No se pudieron cargar los registros. Recarga la página.
            </p>
          ) : rows.length === 0 ? (
            <p className="p-8 text-center text-muted-foreground">
              No hay registros con este filtro.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Origen</TableHead>
                  {config.headers.map((title) => (
                    <TableHead key={title}>{title}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatDateTime(row.createdAt)}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={row.status}
                        onValueChange={(value) =>
                          statusMutation.mutate({ id: row.id, status: value })
                        }
                      >
                        <SelectTrigger
                          aria-label={`Estado de ${row.cells[0] ?? "registro"}`}
                          className="h-10 w-36 border-input capitalize"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {config.statuses.map((option) => (
                            <SelectItem key={option} value={option} className="capitalize">
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {row.origin}
                    </TableCell>
                    {row.cells.map((cell, index) => (
                      <TableCell key={index} className="max-w-xs align-top">
                        {cell}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {rowsQuery.hasNextPage ? (
          <div className="mt-6 text-center">
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-full px-6"
              onClick={() => void rowsQuery.fetchNextPage()}
              disabled={rowsQuery.isFetchingNextPage}
            >
              {rowsQuery.isFetchingNextPage ? "Cargando…" : "Cargar más"}
            </Button>
          </div>
        ) : null}
      </main>
    </div>
  );
}
