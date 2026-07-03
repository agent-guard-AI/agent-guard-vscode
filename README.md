# Kimi Status Indicator

Extensão para VS Code/Kiro que mostra o estado atual do agente Kimi Code **por aba/editor**, indicando visualmente qual worktree está ativa/ocupada pelo agente.

## Funcionalidades

- **Indicador por aba**: arquivos e diretórios dentro de um worktree monitorado recebem um emblema (🔵 trabalhando, 🟡 esperando, 🔴 erro, 🟢 parado).
- **Título de terminal**: o terminal vinculado ao worktree ativo continua tendo seu título atualizado.
- **Multi-worktree**: cada worktree tem seu próprio arquivo de estado, permitindo visão independente por projeto/aba.

## Estado por worktree

O hook `hooks/kimi-status-hook.sh` escreve:

- `~/.kimi-code/agent-state.json` — estado global (compatibilidade).
- `~/.kimi-code/agent-states/<hash>.json` — estado individual por worktree.

A extensão lê todos os arquivos de `~/.kimi-code/agent-states/` e aplica decorações aos recursos do workspace que pertencem a worktrees monitorados.

## Desenvolvimento

```bash
npm install
npm run compile
npm test
```

## Instalação manual

1. Copie este diretório para `~/.vscode/extensions/hmvip.kimi-status-indicator-0.1.0`.
2. Recarregue o VS Code.
3. Configure o Kimi Code para chamar `hooks/kimi-status-hook.sh` nos eventos de mudança de estado.
