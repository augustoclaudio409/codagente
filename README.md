# Código Agente de Vendas — Página de Acesso Premium

Esta é a página de acesso premium para o **Código Agente de Vendas (Auditor Comercial Treinado por IA)**. Projetada para ser limpa, rápida e responsiva, com visual moderno inspirado em referências como Stripe, Linear e Notion.

---

## 🎨 Identidade Visual
- **Tema Escuro SaaS Premium**: Fundo preto profundo e cinza chumbo com gradientes sutis.
- **Destaques**: Laranja elétrico (`#ff5c00`) nos elementos interativos primários.
- **Tipografia**: Fonte moderna **Inter** com ótima legibilidade.
- **Efeitos**: Elementos em glassmorphism (efeito vidro) e micro-animações em botões e inputs.

---

## 🛠️ Tecnologias Utilizadas
- **Frontend**: HTML5 Semântico, CSS3 Moderno (CSS Variables, Flexbox, Grid) e JavaScript Nativo (ES6).
- **Backend (Opcional/Local)**: Node.js com Express para salvar leads em um arquivo local `leads.json` de forma transparente.

---

## 💾 Salvamento e Gestão de Leads

A página foi construída com foco em resiliência e não exige banco de dados complexo:

1. **LocalStorage**: Cada lead inserido é imediatamente salvo no navegador do usuário.
2. **Servidor Local (JSON)**: Se você rodar o servidor Node.js incluído, os dados também serão enviados para a API e salvos no arquivo local `leads.json`.
3. **Painel de leads integrado (Admin Console)**:
   - Acesso rápido: Há um cadeado discreto no canto inferior direito do rodapé (ou pressione o atalho **`Ctrl + Shift + L`** a partir de qualquer tela).
   - O painel exibe todos os leads salvos localmente e no servidor de forma unificada.
   - Fornece um botão de **Exportar CSV** diretamente no navegador para abrir os leads em programas como Excel ou Google Planilhas.

---

## 🚥 Captura de Tráfego (UTMs)
A página captura automaticamente os parâmetros de URL e referrer para rastrear a origem das suas visitas:
- Parâmetros rastreados: `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`.
- Origem do link (Referrer): Identifica o site de onde a visita partiu (ex: Instagram, Facebook, Google, etc.).

---

## 🚀 Como Executar

### Opção A: Como Página Estática (Apenas Frontend)
Basta abrir o arquivo `index.html` diretamente no navegador. Toda a lógica de salvamento e exportação de leads funcionará utilizando o `localStorage` do seu próprio navegador.

### Opção B: Servidor Node.js Completo (Com salvamento local em arquivo JSON)
1. Certifique-se de ter o [Node.js](https://nodejs.org/) instalado no sistema.
2. Abra o terminal (Prompt de Comando ou PowerShell) na pasta do projeto no seu Desktop:
   ```bash
   cd "C:\Users\User\Desktop\CÓDIGO AGENTE"
   ```
3. Instale as dependências:
   ```bash
   npm install
   ```
4. Inicie o servidor:
   ```bash
   npm start
   ```
5. Acesse no navegador:
   - Interface: **`http://localhost:3000`**
   - Dados JSON brutos: **`http://localhost:3000/api/leads`**
   - Exportação automática de CSV: **`http://localhost:3000/api/leads/export`**
