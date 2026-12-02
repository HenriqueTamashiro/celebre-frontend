import * as Style from "./styled";

const HOURS = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, "0"));
/** De 5 em 5: o agendador publica cada horário numa janela de 5 minutos. */
const MINUTES = Array.from({ length: 12 }, (_, step) => String(step * 5).padStart(2, "0"));

/**
 * Horário de 5 em 5 minutos: duas listas (hora e minuto) em vez do <input type="time">,
 * que deixaria escolher 09:07.
 *
 *   value "09:05" → hora 09, minuto 05 → muda o minuto para 10 → onChange("09:10")
 *
 * Os horários antigos fora da grade (ex.: "12:07") foram arredondados no banco pela migration
 * 20261204000000_five_minute_times.
 */
export default function TimeSelect({ value, onChange }: { value: string; onChange: (time: string) => void }) {
  const [hour = "09", rawMinute = "00"] = value.split(":");
  const minute = String(Math.floor(Number(rawMinute) / 5) * 5).padStart(2, "0");

  return (
    <Style.Row>
      <select aria-label="Hora" value={hour} onChange={(event) => onChange(`${event.target.value}:${minute}`)}>
        {HOURS.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      <span aria-hidden>:</span>
      <select aria-label="Minuto" value={minute} onChange={(event) => onChange(`${hour}:${event.target.value}`)}>
        {MINUTES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </Style.Row>
  );
}

