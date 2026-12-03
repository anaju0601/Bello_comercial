import { createFormsServer, loadConfig } from './forms.mjs';

const config = loadConfig();
const server = createFormsServer({ config });
server.listen(Number(process.env.API_PORT || 3001), process.env.API_HOST || '127.0.0.1', () => {
  console.log(`API de formulários iniciada. Configuração de envio: ${config.ready ? 'presente; valide o SMTP antes da publicação' : 'pendente'}.`);
});
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => server.close());
