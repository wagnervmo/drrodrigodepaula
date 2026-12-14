# Landing page — Dr. Rodrigo de Paula

Site estático (HTML, CSS e JS puros).

- `index.html` — landing page
- `formulario.html` — formulário em etapas
- `obrigado.html` — página de obrigado com o botão do grupo
- `privacidade.html` — política de privacidade (LGPD)
- `assets/` — imagens, fontes e scripts (tudo servido pelo próprio site)
- `.htaccess` — HTTPS obrigatório e cabeçalhos de segurança (HostGator / Apache)

## Publicação na HostGator (automática)
A cada atualização da branch `main`, o GitHub envia o site por FTPS para a pasta da conta FTP (crie a conta FTP com Diretório = `public_html`).
Para ativar, crie três segredos em **Settings → Secrets and variables → Actions → New repository secret**:

| Nome | Valor |
|---|---|
| `FTP_SERVER` | servidor FTP da conta (aparece no cPanel, em "Contas FTP") |
| `FTP_USERNAME` | usuário de uma conta FTP criada só para o site |
| `FTP_PASSWORD` | senha dessa conta FTP |

Depois rode em **Actions → Publicar na HostGator → Run workflow**.

## Antes de divulgar
1. Link do grupo em `obrigado.html`.
2. `RD_PUBLIC_TOKEN` em `assets/js/form.js` e os campos personalizados no RD (`cf_incomodo`, `cf_procedimento_anterior`, `cf_prazo_cirurgia`, `cf_deslocamento`).
3. CRO em `index.html`.
4. Razão social, CNPJ, cidade e e-mail de contato em `privacidade.html`.
5. Termo de consentimento das pacientes do antes e depois.
