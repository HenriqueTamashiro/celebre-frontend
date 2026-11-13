import { useState } from "react";
import type { AnnouncementChannel } from "../../services/channels";
import { Field } from "../../styles/ui";

const ALL = "";
const NO_TEAM = "Sem equipe";

interface Props {
  channels: AnnouncementChannel[];
  /** null: todos os canais configurados. */
  value: string | null;
  onChange: (channelId: string | null) => void;
}

/**
 * "Onde postar": Equipe + Canal. Guarda só o canal; a equipe é um filtro da lista.
 *
 *   Equipe: Todas      → Canal: Todos os canais configurados | RH › Geral | TI › Avisos
 *   Equipe: Team Solo  → Canal: General | Avisos
 */
export default function ChannelSelect({ channels, value, onChange }: Props) {
  const teamOf = (channel: AnnouncementChannel) => channel.teamName ?? NO_TEAM;
  const teams = [...new Set(channels.map(teamOf))].sort((a, b) => a.localeCompare(b));
  const selected = channels.find((channel) => channel.id === value);
  const [pickedTeam, setPickedTeam] = useState(ALL);
  const team = selected ? teamOf(selected) : pickedTeam;
  const options = team === ALL ? channels : channels.filter((channel) => teamOf(channel) === team);

  function changeTeam(next: string) {
    setPickedTeam(next);
    // Ao escolher uma equipe, já fica o primeiro canal dela (o "todos" vale para a empresa toda).
    onChange(next === ALL ? null : (channels.find((channel) => teamOf(channel) === next)?.id ?? null));
  }

  return (
    <>
      <Field>
        Equipe
        <select value={team} onChange={(event) => changeTeam(event.target.value)}>
          <option value={ALL}>Todas</option>
          {teams.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </Field>
      <Field>
        Canal
        <select value={value ?? ALL} onChange={(event) => onChange(event.target.value || null)}>
          {team === ALL && <option value={ALL}>Todos os canais configurados</option>}
          {options.map((channel) => (
            <option key={channel.id} value={channel.id}>
              {team === ALL ? channel.displayName : (channel.channelName ?? "Canal")}
            </option>
          ))}
        </select>
        {channels.length === 0 && <small>Nenhum canal ainda. No Teams, escreva @Celebre configurar canal.</small>}
      </Field>
    </>
  );
}
