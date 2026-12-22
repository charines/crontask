# Skills do fluxo: origem

As skills vêm do fork `charines/mattpocock-skills` (de `mattpocock/skills`, licença MIT) pelo submodule
`vendor/mattpocock-skills`, travado num commit. Aqui ficam só symlinks relativos: nada é copiado.

- Clone novo: `git clone --recurse-submodules https://github.com/charines/crontask`.
- Clone que já existe: `git submodule update --init --depth 1`.
- Atualizar para o fork atual, numa branch com PR:
  `git -C vendor/mattpocock-skills fetch --depth 1 origin main && git -C vendor/mattpocock-skills checkout FETCH_HEAD`
  e commitar o ponteiro novo.
- Skill nova: `ln -s ../../vendor/mattpocock-skills/skills/<área>/<nome> .claude/skills/<nome>`.
- As de comando (`disable-model-invocation: true`: grill-me, grill-with-docs, to-spec, to-tickets,
  implement, retro, setup-matt-pocock-skills) só rodam quando o Charles digita `/<nome>`. Pedidas em
  linguagem natural, o agente lê e segue o `SKILL.md` da pasta.
- Não rodar a etapa de skills do `/setup-projeto` aqui: ela usa `DevSkills` e tira os symlinks do git.
