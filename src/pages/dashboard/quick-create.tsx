import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { describeError } from "../../hooks/useApiResource";
import { createCelebration, type CelebrationType } from "../../services/celebrations";
import { Button, Card, CardHeader, ErrorText, Field } from "../../styles/ui";
import { displayName, TYPE_INFO } from "../../utils/celebration-format";
import * as Style from "./styled";

/**
 * Card "Criar celebração" da Visão geral: cadastro rápido com o essencial.
 * Para mensagem, @menção ou contagem de anos em data especial, há o formulário completo.
 *
 * O <input type="date"> devolve "AAAA-MM-DD" (ex.: "2020-02-10"), que viramos day/month/year.
 * Regra do ano: só tempo de empresa guarda o ano (é o de admissão); aniversário NÃO guarda.
 */
export default function QuickCreate({ onCreated }: { onCreated: () => void }) {
  const [type, setType] = useState<CelebrationType>("BIRTHDAY");
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Desestruturação: "2020-02-10".split("-") → ["2020", "02", "10"]
    const [year, month, day] = date.split("-").map(Number);
    setPending(true);
    setError("");
    setCreated("");
    try {
      const saved = await createCelebration({
        type,
        // Data especial usa "title"; os outros tipos usam "personName".
        ...(type === "CUSTOM" ? { title: name } : { personName: name }),
        day,
        month,
        year: type === "WORK_ANNIVERSARY" ? year : undefined,
      });
      setCreated(`${TYPE_INFO[saved.type].emoji} ${displayName(saved)} cadastrado!`);
      setName("");
      setDate("");
      onCreated();
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <h2>Criar celebração</h2>
          <p>Defina a ocasião, a pessoa e a data.</p>
        </div>
      </CardHeader>

      <Style.QuickForm onSubmit={handleSubmit}>
        <Style.TwoColumns>
          <Field>
            Ocasião
            <select value={type} onChange={(event) => setType(event.target.value as CelebrationType)}>
              {Object.entries(TYPE_INFO).map(([value, info]) => (
                <option key={value} value={value}>
                  {info.label}
                </option>
              ))}
            </select>
          </Field>
          <Field>
            {type === "WORK_ANNIVERSARY" ? "Data de admissão" : "Data"}
            <input type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
          </Field>
        </Style.TwoColumns>

        <Field>
          {type === "CUSTOM" ? "Título" : "Pessoa"}
          <input
            required
            maxLength={150}
            placeholder={type === "CUSTOM" ? "Ex.: Fundação da empresa" : "Ex.: Marina Costa"}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>

        <div>
          <Style.ChannelLabel>Canal de envio</Style.ChannelLabel>
          <Style.Chips>
            <Style.Chip $selected>💬 Microsoft Teams</Style.Chip>
          </Style.Chips>
        </div>

        {error && <ErrorText role="alert">{error}</ErrorText>}
        {created && <Style.Success role="status">{created}</Style.Success>}

        <Button type="submit" $block disabled={pending}>
          {pending ? "Salvando…" : "Salvar celebração"}
        </Button>
        <Style.SmallLink as={Link} to="/datas/nova">
          Formulário completo (mensagem, @menção) →
        </Style.SmallLink>
      </Style.QuickForm>
    </Card>
  );
}
