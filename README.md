# Dead Tide • Site de apresentação 1.1

Página estática em português para a campanha “Seis chamadas perdidas”. A arte de capa é conceitual, criada com IA. Os vídeos são do prólogo do jogo. A página não contém o executável ou os arquivos do projeto Unity.

## Publicação na Vercel

1. No painel da Vercel, escolha **Add New → Project** e importe **Corazon-DevOps/ReqdTide**.
2. Use a branch de produção **main**, o preset **Other** e o diretório raiz **./**.
3. Mantenha os padrões de instalação, build e saída. O site contém um arquivo index.html na raiz e dispensa variáveis de ambiente.
4. Clique em **Deploy**. Confira o prólogo e o botão **Baixar jogo** na URL gerada.

Com a integração Git ativa, cada envio para a main atualiza a produção. A pasta do jogo Unity é independente.

## Cópia local no Windows

Para baixar o site pela primeira vez, use o CMD.

```cmd
cd /d C:\GAME\SURVIVAL
git clone https://github.com/Corazon-DevOps/ReqdTide.git
```

Para atualizar uma cópia existente, use os comandos abaixo.

```cmd
cd /d C:\GAME\SURVIVAL\ReqdTide
git pull --ff-only origin main
```

## Teste local

Com Python 3, rode `python -m http.server 5173 --bind 127.0.0.1` e acesse http://127.0.0.1:5173. Teste em HTTP para carregar as legendas VTT. O navegador pode bloqueá-las ao abrir o arquivo local diretamente.

- **Baixar jogo** explica o estado de desenvolvimento. A pessoa copia uma mensagem e precisa enviá-la no Direct de @deadtide.game. O site não coleta dados, não registra entradas automaticamente e não dispara mensagens. A fila é gerida pelo perfil. Verifique no aplicativo do Instagram se o perfil recebe solicitações de mensagem de pessoas que não o seguem.
- A trilha **Duas Luzes** começa desligada. Os vídeos de fundo são silenciosos. As legendas em português ficam nos controles do player do prólogo e dos três trechos.
- As setas, as miniaturas e o gesto horizontal trocam o cenário. A opção de reduzir movimento do sistema desativa chuva, faíscas e reprodução automática dos fundos.
- Para trocar o Instagram, atualize os links de perfil e o link ig.me/m/ em index.html. Para lançar o jogo, substitua todos os botões data-wait e revise a descrição, o modal e os links.
- Para atualizações de mídia imediatas, use novos nomes de arquivo ou considere o cache de um dia.

## Linha do tempo

O endereço [reqdtide.vercel.app/#desenvolvimento](https://reqdtide.vercel.app/#desenvolvimento) abre a seção da etapa atual. Os marcos resumem as versões do jogo até a Beta 3.5. As versões do site usam a série de tags `site-v`. A linha do tempo é editorial e não consulta o repositório do jogo ao carregar.

Para publicar uma nova etapa, edite `index.html`.

1. Insira um botão em `.track` e um artigo em `.logbook`, na mesma ordem. O `aria-controls` do botão aponta para o ID do artigo e o `aria-labelledby` do artigo aponta para o ID do botão.
2. Mova `aria-current="step"`, o texto “Atual” e `aria-selected="true"` para o novo marco. O botão anterior recebe `aria-selected="false"` e `tabindex="-1"`. O atual não precisa de tabindex. Deixe apenas o artigo atual sem `hidden`.
3. Revise a descrição de cada etapa, o atalho `#current-beta` e a indicação de disponibilidade. Em telas pequenas, agrupe versões anteriores por tema para manter seis marcos legíveis.
4. Confira clique, setas de navegação, teclas ←, →, Home, End e gesto lateral sobre a imagem. A fila deve continuar abrindo a confirmação antes do Direct. Teste com a preferência de movimento reduzido.

## Materiais

A abertura de 48 segundos, os recortes, a boia, a música, os símbolos e a marca vêm de Dead Tide, versão 0.32 Beta 3.3. Os diálogos foram legendados a partir da faixa de áudio. As famílias Manrope e Barlow Condensed são servidas localmente com suas licenças SIL OFL em fonts.

A ilustração do abrigo em `media/abrigo.webp` é uma arte conceitual criada com IA a partir do modelo da oficina de Dead Tide. As legendas identificam a origem das imagens na linha do tempo.
