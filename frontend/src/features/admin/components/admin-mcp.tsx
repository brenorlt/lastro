"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/primitives";
import { toast } from "@/components/ui/toaster";
import { api } from "@/services/api-client";
import { userMessage } from "@/services/api-error";
import { formatDate } from "@/lib/format";

type Key = { id: string; expiresAt: string; lastUsedAt: string | null };
const path = "/admin/mcp/keys";

export function AdminMcp() {
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <CardBody>
        <details onToggle={(event) => setOpen(event.currentTarget.open)}>
          <summary className="text-ink cursor-pointer text-sm font-medium">Conectar MCP · Acessos e funil</summary>
          {open && <Connection />}
        </details>
      </CardBody>
    </Card>
  );
}

function Connection() {
  const [secret, setSecret] = useState<{ id: string; token: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const keys = useQuery({
    queryKey: ["admin", "mcp", "keys"],
    queryFn: async () => (await api.get<Key[]>(path)).data,
  });
  const url = window.location.origin + "/api/admin/mcp";

  async function change(id?: string) {
    if (id && !window.confirm("Revogar esta chave? O cliente conectado perderá o acesso.")) return;
    setBusy(true);
    try {
      if (id) {
        await api.delete(path + "/" + id);
        if (secret?.id === id) setSecret(null);
        toast.success("Chave revogada");
      } else {
        setSecret((await api.post<{ id: string; token: string }>(path)).data);
      }
      await keys.refetch();
    } catch (error) {
      toast.error(userMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="text-ink-2 mt-4 space-y-3 text-sm">
      <p>
        Consulte visitas, contas ativas e conversão em 7, 30 ou 90 dias. O MCP tem acesso somente de leitura a dados
        agregados.
      </p>
      <p>
        Use HTTP com autenticação Bearer. No Codex, defina a variável LASTRO_ADMIN_TOKEN com a chave e execute o comando
        abaixo no terminal.
      </p>
      <code className="bg-surface-sunken block rounded-lg p-3 text-xs break-all select-all">
        codex mcp add lastro-admin --url {url} --bearer-token-env-var LASTRO_ADMIN_TOKEN
      </code>
      {secret ? (
        <div className="space-y-2" role="status">
          <p>Guarde a chave {secret.id.slice(0, 8)} agora. Ao fechar esta seção, ela ficará oculta permanentemente.</p>
          <code className="bg-surface-sunken block rounded-lg p-3 break-all select-all">{secret.token}</code>
          <Button size="sm" variant="secondary" onClick={() => setSecret(null)}>
            Já guardei
          </Button>
        </div>
      ) : (
        <Button size="sm" loading={busy} onClick={() => void change()}>
          Gerar chave por 90 dias
        </Button>
      )}
      {keys.isError && <p role="alert">{userMessage(keys.error)}</p>}
      {keys.data?.map((key) => (
        <div key={key.id} className="border-line flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <span>
            Chave {key.id.slice(0, 8)} · Expira em {formatDate(key.expiresAt)} ·{" "}
            {key.lastUsedAt ? "Último uso em " + formatDate(key.lastUsedAt) : "Sem uso"}
          </span>
          <Button size="sm" variant="secondary" disabled={busy} onClick={() => void change(key.id)}>
            Revogar
          </Button>
        </div>
      ))}
    </div>
  );
}
