import { useState } from "react";
import LoadState from "../../components/load-state";
import { describeError, useApiResource } from "../../hooks/useApiResource";
import { deleteChannel, listChannels, type AnnouncementChannel } from "../../services/channels";
import { Button, Card, ErrorText, Muted, PageHeader } from "../../styles/ui";
import * as Style from "./styled";

const dateFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" });

/**
 * Canais que recebem os parabéns. Não há botão "adicionar": o bot só descobre o endereço
 * de um canal quando alguém escreve nele "@Celebre configurar canal".
 */
export default function Channels() {
  const { state, reload } = useApiResource(listChannels);

  return (
    <>
      <PageHeader>
        <div>
          <h1>Canais</h1>
          <Muted>Onde os parabéns são publicados.</Muted>
        </div>
      </PageHeader>

      <Style.HowTo>
        Para adicionar um canal, um administrador escreve dentro dele, no Teams:{" "}
        <code>@Celebre configurar canal</code>
      </Style.HowTo>

      <LoadState state={state} onRetry={reload}>
        {(channels) => <ChannelList channels={channels} onChanged={reload} />}
      </LoadState>
    </>
  );
}

function ChannelList({
  channels,
  onChanged,
}: {
  channels: AnnouncementChannel[];
  onChanged: () => void;
}) {
  const [error, setError] = useState("");

  async function remove(channel: AnnouncementChannel) {
    if (!window.confirm(`Parar de publicar em "${channel.displayName}"?`)) return;
    try {
      await deleteChannel(channel.id);
      onChanged();
    } catch (caught) {
      setError(describeError(caught));
    }
  }

  if (channels.length === 0) {
    return (
      <Card>
        <Muted>Nenhum canal configurado — os parabéns ainda não aparecem em lugar nenhum.</Muted>
      </Card>
    );
  }

  return (
    <Card>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      <Style.List>
        {channels.map((channel) => (
          <li key={channel.id}>
            <div>
              <strong>💬 {channel.displayName}</strong>
              <Muted>Configurado em {dateFormat.format(new Date(channel.createdAt))}</Muted>
            </div>
            <Button $variant="danger" onClick={() => void remove(channel)}>
              Remover
            </Button>
          </li>
        ))}
      </Style.List>
    </Card>
  );
}
