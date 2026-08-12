# Plano Técnico — Weather App

## 1. Architecture Overview

A aplicação será implementada como uma SPA em React + TypeScript, com foco em simplicidade, baixo acoplamento e respostas rápidas para consultas de clima. A arquitetura será orientada a fluxos de dados bem definidos:

1. O usuário digita uma cidade.
2. A camada de serviço valida a entrada e chama a API pública de geocoding do Open-Meteo.
3. Se houver resultados únicos, o app seleciona a localidade; se houver ambiguidade, exibe opções de cidade/estado/país.
4. A aplicação solicita os dados de previsão do clima para a localização escolhida.
5. O estado global/local da tela controla loading, sucesso, erro e vazio.
6. A renderização da UI transforma os dados em cards, listas e indicadores visuais com conversão de unidades.

Essa abordagem atende diretamente a RF1, RF2, RF3, RF4, RF5, RF6 e RF7 da especificação, mantendo a aplicação estável e fácil de testar em um modelo sem backend.

### Decisão arquitetural principal

- Não haverá backend próprio; a aplicação acessa o Open-Meteo diretamente do cliente.
- O código será dividido em camadas pequenas: componentes, hooks, services, types e utilitários.
- A lógica de negócios e a conversão de unidades serão isoladas em funções puras para facilitar testes e reduzir risco de regressão.

## 2. Tech Stack (com justificativa)

### React + TypeScript
- Permite interface declarativa e componentizada, ideal para uma SPA simples e responsiva.
- A tipagem estrita reduz erros em contratos de dados e aumenta previsibilidade em conversões de temperatura e campos de API.
- Rastreia requisitos: RF1, RF2, RF3, RF4, RF5, RF7, NFR2, NFR3.

### Vite
- Estrutura leve para desenvolvimento rápido e build eficiente.
- Compatível com React, Tailwind e testes com Vitest, sem over-engineering.
- Rastreia requisitos: NFR1 e simplicidade operacional do projeto.

### Tailwind CSS
- Garante rapidez no design mobile-first e visual dark glassmorphism definido no projeto.
- Reduz CSS customizado e deixa o layout responsivo mais previsível.
- Rastreia requisitos: RF8, NFR2, NFR3.

### Vitest + Testing Library
- Substitui a necessidade de uma arquitetura de teste pesada.
- Facilita testes unitários de conversão de temperatura, rendering de loading/erro e interações do formulário.
- Rastreia requisitos: RF5, RF6, RF7, NFR6.

### Playwright
- Permite validar fluxos end-to-end: busca, escolha de cidade, estados de erro e alternância de unidade.
- Garante experiência real em navegadores e viewports distintos.
- Rastreia requisitos: AC1.1, AC1.3, AC3.1, AC4.1, NFR3.

### Open-Meteo
- API pública sem credencial, atendendo ao requisito NFR5.
- Boa cobertura para geocoding e previsão de 5 dias.
- Rastreia requisitos: RF1, RF2, RF3, RF4.

## 3. Project Structure (pastas e responsabilidades)

```text
src/
  components/
    App.tsx                  # composição da shell principal
    SearchForm.tsx           # busca por cidade + validação
    CitySelector.tsx         # lista de sugestões em caso de ambiguidade
    CurrentWeatherCard.tsx   # clima atual
    ForecastList.tsx         # previsão de 5 dias
    UnitToggle.tsx           # switch °C / °F
    StatusState.tsx          # loading, erro, vazio
    ...

  hooks/
    useWeatherQuery.ts       # orquestra busca e estados da tela
    useUnitPreference.ts     # unidade atual e conversão global

  services/
    weatherApi.ts            # chamadas para geocoding e forecast
    normalizeWeather.ts      # transformação de payloads externos

  types/
    weather.ts               # contratos TS compartilhados
    api.ts                   # tipos de resposta da API externa

  utils/
    temperature.ts           # conversão °C <-> °F
    formatters.ts            # formatadores de data e temperatura
    validation.ts            # regras de entrada da busca

  styles/
    globals.css              # estilos globais + tokens Tailwind

  app/
    providers.tsx            # providers, se necessário
    routes.tsx               # se houver roteamento no futuro

  main.tsx
  App.tsx

public/
  (assets estáticos; se necessário)

tests/
  unit/
    temperature.test.ts
    weatherApi.test.ts
  integration/
    App.test.tsx

playwright/
  e2e/
    weather-flow.spec.ts
```

### Responsabilidades por camada
- Components: foco em UI, acessibilidade e estrutura visual.
- Hooks: encapsulam o estado e os efeitos de busca.
- Services: isolam chamadas HTTP e tratamento de payloads externos.
- Types: definem contratos e reduzem acoplamento entre API e UI.
- Utils: funções puras para conversão e formatação.

## 4. Data Model (tipos/interfaces)

Os tipos abaixo devem refletir o contrato entre o serviço externo e a camada de UI, sem depender de detalhes de implementação.

```ts
export type UnitSystem = 'celsius' | 'fahrenheit';

export interface City {
  id: number;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  label: string; // ex.: "São Paulo, Brasil"
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  weatherCode: number;
  weatherLabel: string;
  humidity: number;
  windSpeed: number;
  pressure: number;
  precipitation: number;
  apparentTemperature?: number;
}

export interface ForecastDay {
  date: string;
  temperatureMin: number;
  temperatureMax: number;
  weatherCode: number;
  weatherLabel: string;
  precipitation: number;
  windSpeed: number;
}

export interface WeatherForecast {
  city: City;
  current: CurrentWeather;
  forecast: ForecastDay[];
}

export interface ApiError {
  code: 'network' | 'api' | 'invalid_response' | 'not_found';
  message: string;
  retryable: boolean;
}

export interface SearchState {
  status: 'idle' | 'loading' | 'success' | 'error' | 'empty';
  city?: City;
  data?: WeatherForecast;
  error?: ApiError;
}
```

### Observações sobre o modelo
- `CurrentWeather` e `ForecastDay` representam os valores em Celsius conforme retorno da API; a conversão para Fahrenheit acontece na camada de apresentação ou em utilitários puros.
- `City` tem campos suficientes para desambiguação e para construir rótulos claros.
- `ApiError` permite que a UI exponha mensagens amigáveis e ações de retry sem quebrar a experiência.
- O contrato segue a especificação de clima atual + previsão de 5 dias e ainda mantém flexibilidade para estados de erro e vazio.

## 5. Data Flow (busca → service → estado → UI)

O fluxo de dados será linear e previsível:

1. `SearchForm` coleta o texto digitado e dispara a busca.
2. `useWeatherQuery` valida a entrada, bloqueando buscas vazias e entradas inválidas.
3. O service `weatherApi.ts` chama o endpoint de geocoding do Open-Meteo.
4. Se houver múltiplos resultados, o app armazena a lista de cidades e exibe `CitySelector`.
5. Uma vez escolhida a cidade, o service chama o endpoint de forecast com latitude, longitude e parâmetros relevantes.
6. O payload bruto é normalizado por `normalizeWeather.ts` para o contrato `WeatherForecast`.
7. O estado `SearchState` atualiza `status`, `data` e `error`.
8. Os componentes de UI renderizam:
   - `CurrentWeatherCard`: dados atuais;
   - `ForecastList`: próximos 5 dias;
   - `UnitToggle`: estado de unidade;
   - `StatusState`: loading, erro ou vazio.

### Regra de rastreio
- Busca + desambiguação: RF1, RF2, AC1.1, AC1.3.
- Clima atual e previsão: RF3, RF4, AC2.1, AC1.2.
- Loading/erro/vazio: RF6, RF7, AC4.1, AC4.2.
- Conversão de unidade: RF5, AC3.2, AC3.3.

## 6. External APIs (Open-Meteo geocoding + forecast, com parâmetros)

### 6.1 Geocoding
Endpoint principal:

```text
https://geocoding-api.open-meteo.com/v1/search
```

Parâmetros relevantes:
- `name`: texto digitado pelo usuário
- `count`: número de resultados esperados, normalmente 5 a 10
- `language`: `pt`
- `format`: `json`

Objetivo:
- Encontrar cidades correspondentes ao termo e fornecer `latitude`, `longitude`, `country`, `admin1` e `timezone`.

### 6.2 Forecast
Endpoint principal:

```text
https://api.open-meteo.com/v1/forecast
```

Parâmetros relevantes:
- `latitude`: obtido do geocoding
- `longitude`: obtido do geocoding
- `current`: `temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,pressure_msl,wind_speed_10m,weather_code`
- `daily`: `weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max`
- `timezone`: `auto`
- `forecast_days`: `5`
- `temperature_unit`: valor inicialmente `celsius`, depois alternado conforme `°F` ou `°C`
- `wind_speed_unit`: `kmh` ou `mph`

Objetivo:
- Recuperar clima atual e previsão de 5 dias, incluindo dia atual e próximos 4 dias.

### Tratamento da API
- A aplicação deve tratar erros de rede (`fetch` rejeitado), de resposta inválida e de ausência de dados.
- O service não deve quebrar a UI; ele deve retornar um `ApiError` estruturado para a camada de apresentação.
- A forma de request pode ser simples em fetch nativo, sem necessidade de biblioteca externa, o que reduz dependência e custo de manutenção.

## 7. State Management

Como a aplicação é pequena e a lógica não exige um estado global complexo, a solução recomendada é usar:
- `useState` e `useEffect` em hooks específicos;
- estado local por tela e componente;
- estado derivado para unidade e mensagens.

### Estado global mínimo

```ts
interface AppState {
  unit: UnitSystem;
  query: string;
  selectedCity?: City;
  search: SearchState;
}
```

### Justificativa
- Evita over-engineering com Redux/Zustand para um caso de uso simples.
- Mantém a arquitetura fácil de entender e testável.
- A lógica de busca e de conversão permanece em hooks e services, sem espalhar efeitos colaterais pelos componentes.

### Requisitos atendidos
- `useWeatherQuery`: centraliza loading, erro, sucesso e vazio; atende RF6 e NFR4.
- `useUnitPreference`: mantém o estado da unidade e reaplica conversão sem recarregar a página; atende RF5.

## 8. Error Handling Strategy (loading, erro, vazio, retry)

A estratégia será baseada em um modelo explícito de status para garantir consistência em toda a interface.

### Estados

- `idle`: ainda não houve busca.
- `loading`: busca em andamento com feedback visual imediato.
- `success`: dados carregados e renderizados.
- `error`: falha de rede, API ou resposta inválida.
- `empty`: resposta válida, mas sem dados para exibir.

### Estratégia de UX
- Loading: mostrar spinner ou skeleton leve sobre o card principal e a previsão.
- Error: exibir mensagem amigável como “Não foi possível carregar os dados do clima. Tente novamente.”
- Empty: mensagem como “Nenhum dado disponível para esta cidade no momento.”
- Retry: botão de tentativa novamente sem reiniciar a sessão inteira.

### Implementação recomendada
- O service deve encapsular try/catch e normalizar exceções em `ApiError`.
- Components usam o `status` para decidir o que renderizar.
- A lógica de retry é acionada pelo mesmo fluxo de busca, reaproveitando validação e API calls.

### Requisitos atendidos
- RF6, RF7, AC4.1, AC4.2, AC4.3, NFR4, NFR6.

## 9. Testing Strategy (Vitest + Playwright)

### 9.1 Testes unitários com Vitest
Cobrir:
- conversão de Celsius para Fahrenheit e vice-versa;
- validação de entrada da busca;
- normalização de respostas do Open-Meteo;
- mapeamento de erros de rede/API para `ApiError`;
- comportamento do estado `loading`, `error` e `empty`.

### 9.2 Testes de componente com Testing Library
Cobrir:
- renderização do formulário de busca;
- exibição do clima atual quando dados estão disponíveis;
- exibição da previsão de 5 dias;
- alternância de unidade sem recarga;
- mensagens acessíveis para erro e vazio.

### 9.3 Testes E2E com Playwright
Cobrir:
- busca por cidade existente;
- desambiguação por múltiplos resultados;
- seleção de cidade sugerida;
- erro de rede simulado;
- comportamento em viewport mobile e desktop;
- confirmação de que a interface mantém legibilidade e acessibilidade.

### Critérios de aceite cobertos
- AC1.1, AC1.2, AC1.3, AC2.1, AC3.1, AC3.2, AC4.1, AC4.2.

## 10. Risks & Trade-offs

### Risco 1 — Ambiguidade de cidade
- Impacto: médio
- Mitigação: lista de sugestões com país/estado e seleção explícita.
- Rastreia RF2 e AC1.3.

### Risco 2 — API indisponível ou lenta
- Impacto: alto
- Mitigação: estados de erro, retry e mensagens legíveis.
- Rastreia RF7, NFR4, AC4.1.

### Risco 3 — Conversão incorreta de unidade
- Impacto: alto
- Mitigação: lógica em função pura, testada de forma unitária.
- Rastreia RF5, AC3.2, AC3.3.

### Risco 4 — Layout instável em mobile
- Impacto: médio
- Mitigação: mobile-first, grid responsivo e testes de viewport.
- Rastreia RF8, NFR3.

### Trade-off principal
- A arquitetura evita backend e bibliotecas de gestão de estado complexas para manter a solução leve e fácil de manter.
- O custo é que o código deve ser organizado em hooks/services bem definidos para não dispersar lógica pela UI.
- Esse trade-off é aceitável, porque o produto é uma SPA estática, sem requisitos de autenticação ou persistência complexa.

## 11. Traceability Summary

| Requisito da Spec | Decisão Técnica |
| --- | --- |
| RF1, RF2 | Geocoding + CitySelector + state de busca |
| RF3, RF4 | Service de forecast + modelos `CurrentWeather` e `ForecastDay` |
| RF5 | `UnitSystem` + utilitário de conversão + `UnitToggle` |
| RF6, RF7 | `SearchState` + loading/error/empty + retry |
| RF8, NFR3 | Layout mobile-first e Tailwind responsivo |
| NFR5 | Open-Meteo público sem API key |
| NFR2 | A11y em labels, foco, contraste e mensagens claras |
| NFR6 | Estrutura de erro e comportamento consistente |

## Conclusão

O plano técnico prioriza uma arquitetura simples, sem backend, com React, TypeScript, Tailwind e Open-Meteo. Ele mantém a aplicação fácil de evoluir, com estados bem definidos, dados tipados e testes focados nos comportamentos críticos. A estrutura proposta atende à especificação sem introduzir complexidade desnecessária e mantém a entrega alinhada ao objetivo do projeto: uma weather app rápida, confiável e mobile-first.
