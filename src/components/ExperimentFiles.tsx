import { useLayoutEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  EXPERIMENT_FILENAME, MAX_EXPERIMENT_FILE_BYTES, parseExperiment, serializeExperiment,
} from '../simulation/experimentFile';
import type { Experiment } from '../simulation/history';
import Icon from './Icon';

type FileMessage = { kind: 'status' | 'error'; text: string };

export default function ExperimentFiles({ experiment, disabled, onOpen }: {
  experiment: Experiment;
  disabled: boolean;
  onOpen: (experiment: Experiment) => FileMessage;
}) {
  const input = useRef<HTMLInputElement>(null);
  const opening = useRef(false);
  const currentOpen = useRef(onOpen);
  const [reading, setReading] = useState(false);
  const [message, setMessage] = useState<FileMessage | null>(null);

  useLayoutEffect(() => {
    currentOpen.current = onOpen;
  }, [onOpen]);

  function save() {
    const result = serializeExperiment(experiment);
    if (!result.ok) {
      setMessage({ kind: 'error', text: result.error });
      return;
    }

    const url = URL.createObjectURL(new Blob([result.text], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = EXPERIMENT_FILENAME;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ kind: 'status', text: `Se inició la descarga de ${EXPERIMENT_FILENAME}.` });
  }

  async function open(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file || opening.current) return;
    if (file.size > MAX_EXPERIMENT_FILE_BYTES) {
      setMessage({ kind: 'error', text: 'El archivo supera el límite de 256 KiB.' });
      return;
    }

    opening.current = true;
    setReading(true);
    setMessage(null);
    try {
      const result = parseExperiment(await file.text());
      setMessage(result.ok ? currentOpen.current(result.experiment) : { kind: 'error', text: result.error });
    } catch {
      setMessage({ kind: 'error', text: 'No se pudo leer el archivo. Intenta abrirlo nuevamente.' });
    } finally {
      opening.current = false;
      setReading(false);
    }
  }

  return (
    <>
      <button type="button" disabled={disabled} onClick={save}><Icon name="save" /> Guardar experimento</button>
      <button type="button" disabled={disabled || reading} onClick={() => input.current?.click()}>
        <Icon name="open" /> {reading ? 'Leyendo experimento…' : 'Abrir experimento'}
      </button>
      <input ref={input} type="file" accept=".json,application/json" hidden onChange={open} />
      {message && (
        <p className={message.kind === 'error' ? 'form-error file-message' : 'file-message'}
          role={message.kind === 'error' ? 'alert' : 'status'}>{message.text}</p>
      )}
    </>
  );
}
