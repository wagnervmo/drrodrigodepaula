# Landing page — Dr. Rodrigo de Paula

Site estático (HTML, CSS e JS puros).

- `index.html` — landing page
- `formulario.html` — formulário em etapas
- `obrigado.html` — página de obrigado com o botão do grupo
- `privacidade.html` — política de privacidade (LGPD)
- `assets/` — imagens, fontes e scripts (tudo servido pelo próprio site)
- `.htaccess` — HTTPS obrigatório e cabeçalhos de segurança (HostGator / Apache)
- `integracoes/planilha/` — cópia opcional de cada formulário para uma planilha Google (passo a passo em `LEIA-ME.md`; não é publicado na HostGator)

## Publicação na HostGator (automática)
A cada atualização da branch `main`, o GitHub envia o site por FTPS para a pasta da conta FTP.

**Endereço final:** `https://drrodrigodepaula.com.br/landing/`. O domínio já tem o site WordPress na raiz, então a landing fica na pasta `public_html/landing` e **a conta FTP deve ter Diretório = `public_html/landing`** (nunca `public_html`, para não tocar no WordPress). O `.htaccess` desta pasta vale só para `/landing`.
Para ativar, crie três segredos em **Settings → Secrets and variables → Actions → New repository secret**:

| Nome | Valor |
|---|---|
| `FTP_SERVER` | servidor FTP da conta (aparece no cPanel, em "Contas FTP") |
| `FTP_USERNAME` | usuário de uma conta FTP criada só para o site |
| `FTP_PASSWORD` | senha dessa conta FTP |

Depois rode em **Actions → Publicar na HostGator → Run workflow**.

## Antes de divulgar
1. Link do grupo atualizado em `obrigado.html`; validar o convite antes de divulgar.
2. Validar a integração SprintHub e os campos personalizados antes de publicar (ver checklist abaixo).
3. O placeholder de CRO foi removido a pedido do responsável pelo site; antes da divulgação pública, confirmar a identificação profissional exigida pelo CFO.
4. Razão social, CNPJ, cidade e e-mail de contato em `privacidade.html`.
5. Termo de consentimento das pacientes do antes e depois.


## Grupo 2027 — checklist de homologação
- O formulário usa `window.sprint.recordLeadData` com firstname, lastname, email, mobile, city e as quatro respostas. Confirmar assinatura, formato do telefone, permissões de domínio, os nomes dos campos personalizados e a aceitação de UTMs no SDK. A documentação pública da API REST não confirma o contrato desse método.
- O SDK é carregado após o aceite e o preenchimento. Falhas detectáveis de carregamento/execução exibem opção de tentar novamente; retorno sem promessa não é confirmação de cadastro.
- Confirmar com dados sintéticos e autorização da clínica: cadastro único, valores das respostas, campos de origem, eventual CORS/bloqueio de script e comportamento de falha. Excluir o contato de teste depois.
- A qualificação deve ser feita internamente no CRM: prazo de até seis meses E deslocamento diferente de "Seria difícil". Não enviar as respostas ou a qualificação derivada delas à publicidade.
- Pixel Meta 2047703965849374, PageView, FormularioGrupo, LeadQualificado, EntrouGrupo e identificadores fbc/fbp/fbclid não estão ativos nesta versão: o funil é específico de procedimentos de saúde. Revisar a categoria da fonte no Gerenciador de Eventos e as regras de dados sensíveis da Meta antes de ativar qualquer mensuração publicitária. Não enviar dados de saúde ou derivados à Meta. Auditar e desativar, se aplicável, a automação de Lead via servidor do SprintHub para este funil antes de testar.
- Validar o convite do grupo, confirmar a identificação profissional exigida pelo CFO, preencher os dados do controlador e confirmar a autorização das imagens antes da divulgação.
- Caso aprovado o domínio grupo.drrodrigodepaula.com.br, configurar GitHub Pages e DNS com o responsável pelo domínio; não alterar DNS ou o fluxo HostGator automaticamente.

Referências: https://docs.sprinthub.com/topicos/api/api-avancado-tracking-avancado-via-script-de-rastreamento e https://business.secure.facebook.com/business/data-privacy/compliance.
