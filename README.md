# Reservas — frontend Angular 17 para o backend Spring Boot `reserva`

## Como correr
1. Arranque o backend (MySQL com a base `reservas`, depois `./mvnw spring-boot:run` — porta 8080).
2. Aqui: `npm install` e `npm start` → http://localhost:4200
3. Primeiro acesso: no login clique em **Primeiro acesso? Criar super admin** (usa `POST /super/criar`).

O endereço do backend está em `src/environments/environment.ts` (`apiUrl`). O CORS do seu `ConfigSecurity` já permite `localhost:4200`.

## Endpoints usados (todos os do controller)
| Tela | Endpoint |
|---|---|
| Login | `POST /usuario/login` · primeiro acesso `POST /super/criar` |
| Utilizadores | `POST /usuario/criar-usuario` · `POST /usuario/promover-super-admin/{id}` |
| Serviços | `GET /servico/listar-servicos` · `.../procurar-servico-pelo-nome/{nome}` · `.../procurar-servico-pelo-range/{min}/{max}` · `POST /servico/add-servico` · `PUT /servico/add-servico/{id}` |
| Reservas | `GET /reserva-cadeiras/listar-reservas` · `procurar-reserva-por-data/{data}` · `por-estado/{estado}` · `por-servico/{nome}` · `POST add-reserva` · `PUT add-reserva/{id}` · `PUT edit-reserva/{id}/{novaData}` |
| Cadeiras | `GET listar-cadeiras` · `procurar-cadeiras-por-numero/{n}` · `POST add-cadeiras/{n}` · `PUT edit-cadeira/{id}/{n}` |
| Atendimento | `GET chamar/{numeroCadeira}` + os de cima |

## Limites do backend atual (o frontend contorna o que pode)
- **Reservas não têm nome de cliente**: só serviço, data e estado. O painel mostra “Reserva #id”.
- **`listar-cadeiras` só devolve o número**; para editar, o frontend busca o id com `procurar-cadeiras-por-numero`.
- **`procurar-reserva-por-data` só devolve reservas no estado `reservado`** (é a fila do dia).
- Não existe endpoint para **remover cadeira/serviço** nem para **cancelar reserva** — por isso não há esses botões.
- Várias rotas devolvem **texto simples** (“Feita com sucesso”); o frontend já trata isso.

## Patch recomendado no backend (pasta `backend-patch/`, copie por cima dos ficheiros)
Não compilei o Java aqui; reveja antes de usar.
1. **`CadeirasReservaController`** — novo `GET /reserva-cadeiras/listar-atendimentos`. Sem ele o painel não sabe **quem está em cada cadeira** nem mostra o histórico por cadeira.
2. **`ReservasCadeirasService.chamar()`** — hoje a mudança para `terminado` não é gravada (o `save` é feito na tabela `reservas_cadeiras`, sem cascade), a reserva fica `acontecendo` para sempre; e com a fila vazia dá erro e não deixa terminar o último atendimento. O patch usa `MudarEstado` e termina o atendimento mesmo sem fila.
3. **`UsuariosService.criarUsuario()`** — a condição estava invertida (`== null` lançava erro quando o login era novo), por isso nunca criava utilizadores.

## Segurança (vale corrigir)
- `POST /super/criar` é **público**: qualquer pessoa cria um super admin. Use-o só para o primeiro acesso e depois feche a rota.
- Os matchers `/usuario/criarUsuario` e `/usuario/promover-super-admin` não coincidem com as rotas reais (`criar-usuario`, `.../{id}`), logo qualquer utilizador autenticado acede.
- O segredo JWT está fixo no código (`"deved"`) e a senha do MySQL está vazia.

## Perfis e painel público
- `funcionario` vê apenas Atendimento; `admin` e `superadmin` veem tudo.
- `/painel` é público (sem login). Nome, horário, contacto e vídeo: `src/environments/`.
- Backend: copie `PainelPublicoController` e `PainelPublicoSecurity` (pasta Controller), `LoginResponse` (Model/DTo) e `UsuariosService` (Service). Depois saia e entre de novo.
- Em produção, troque a origem CORS em `PainelPublicoSecurity`.
- O bloqueio por perfil é só no frontend; falta aplicar os roles no `ConfigSecurity`.
