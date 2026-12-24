# Formulário do site → Planilha Google

Cada pessoa que responder o formulário do site vira **uma linha** na aba **Leads** de uma planilha Google da equipe.
O envio para o SprintHub continua igual; a planilha é uma cópia extra.

Colunas: Data/hora · Nome · E-mail · WhatsApp · Cidade · as 4 respostas · utm_source, utm_medium, utm_campaign, utm_content, utm_term (só quando a pessoa marca o aceite opcional de origem da campanha) · Página de origem.

> **Atenção (LGPD):** as respostas falam de procedimentos estéticos. Isso é dado sensível de saúde.
> Use uma conta Google **da clínica** (de preferência Google Workspace), compartilhe a planilha só com quem atende os pacientes
> e **nunca** ligue essa planilha a Meta, Google Ads ou outra ferramenta de anúncio.

Tempo estimado: 10 minutos. Não precisa saber programar.

---

## Passo 1 — Criar a planilha

1. Entre em <https://sheets.google.com> com a conta Google da clínica.
2. Clique em **Em branco** (planilha nova).
3. Dê um nome, por exemplo: `Leads — Site Dr. Rodrigo`.
4. Não precisa criar colunas: o script cria a aba **Leads** e os títulos sozinho no primeiro envio.

## Passo 2 — Colar o script

1. Na planilha, clique no menu **Extensões → Apps Script**. Abre uma nova aba.
2. Apague tudo o que estiver escrito no editor (normalmente `function myFunction() {}`).
3. Abra o arquivo [`Codigo.gs`](Codigo.gs) desta pasta no GitHub, clique no botão **Copy raw file** (ícone de copiar) e cole no editor.
4. (Opcional, recomendado) Logo no começo, troque `var TOKEN = '';` por um texto qualquer só seu, por exemplo
   `var TOKEN = 'rodrigo-2027-xk82';`. Anote esse texto: ele vai no Passo 4.
5. Clique no ícone de **disquete (Salvar)**.

## Passo 3 — Publicar como "App da Web"

1. No canto superior direito do Apps Script, clique em **Implantar → Nova implantação**.
2. Clique na engrenagem ao lado de "Selecione o tipo" e escolha **App da Web**.
3. Preencha:
   - **Descrição:** `Formulário do site`
   - **Executar como:** **Eu** (o seu e-mail)
   - **Quem pode acessar:** **Qualquer pessoa**
4. Clique em **Implantar**.
5. O Google vai pedir autorização: **Autorizar acesso** → escolha a sua conta →
   se aparecer "O Google não verificou este app", clique em **Avançado → Acessar (nome do projeto) (não seguro)** → **Permitir**.
   (É normal: o "app" é o próprio script que você colou; ele só mexe nesta planilha.)
6. Copie a **URL do app da Web**. Ela é parecida com
   `https://script.google.com/macros/s/AKfy.../exec`

Teste rápido: cole essa URL no navegador. Deve aparecer `{"ok":true,"mensagem":"Recebedor de formulários ativo."}`.

> "Qualquer pessoa" significa que qualquer um pode **enviar** um formulário para essa URL — **não** dá acesso à planilha.
> Quem pode **abrir** a planilha é só quem você compartilhar nela.

## Passo 4 — Colar a URL no site

1. No GitHub, abra o arquivo `assets/js/form.js` e clique no lápis (**Edit**).
2. Nas primeiras linhas, troque:
   ```js
   var PLANILHA_URL='';
   ```
   por (com a sua URL entre as aspas simples):
   ```js
   var PLANILHA_URL='https://script.google.com/macros/s/AKfy.../exec';
   ```
3. Se você criou um TOKEN no Passo 2, coloque o mesmo texto em `var PLANILHA_TOKEN='';`.
4. Clique em **Commit changes**.

Enquanto `PLANILHA_URL` estiver vazio, o site funciona exatamente como antes (só SprintHub).

## Passo 5 — Testar

1. Abra o formulário do site, preencha com dados de teste (ex.: nome "Teste Planilha") e vá até o final.
2. Em alguns segundos a linha aparece na aba **Leads**.
3. Apague a linha de teste (e o contato de teste no SprintHub).

---

## Se precisar mudar o script depois

Depois de editar o `Codigo.gs` no Apps Script, é preciso publicar de novo **sem trocar a URL**:
**Implantar → Gerenciar implantações → lápis (Editar) → Versão: Nova versão → Implantar.**
(Se usar "Nova implantação", o Google cria uma URL diferente e você teria que trocar no site.)

## Problemas comuns

| O que acontece | O que fazer |
|---|---|
| Nenhuma linha aparece | Confira se a URL termina em `/exec` e se "Quem pode acessar" está como **Qualquer pessoa**. |
| Aparece só às vezes | Veja em Apps Script → **Execuções** se há erros. Um erro `token` significa que o TOKEN do script e o PLANILHA_TOKEN do site estão diferentes. |
| No site publicado não chega, no teste local chega | O arquivo `.htaccess` do site precisa estar publicado junto (ele libera o endereço `script.google.com`). |

## Segurança e privacidade

- Compartilhe a planilha só com as pessoas da equipe que atendem (Compartilhar → adicionar e-mails). Não use "Qualquer pessoa com o link".
- Ative a verificação em duas etapas na conta Google dona da planilha.
- Quando um paciente pedir exclusão dos dados, apague a linha dele aqui **e** no SprintHub.
- O TOKEN fica visível no código do site, então ele só dificulta robôs simples; não é uma senha forte. O script também ignora o campo-armadilha anti-robô, limita o tamanho dos textos e impede que um texto vire fórmula na planilha.
