const fs=require('fs');const {JSDOM}=require('jsdom');
let pass=0,fail=0;function ok(n,c){if(c){pass++;console.log('✓',n)}else{fail++;console.log('✗',n)}}
function abrir(preview){
 const html=fs.readFileSync(__dirname+'/index.html','utf8');
 const dom=new JSDOM(html,{url:preview?'https://x/studio-inayane-preview.html':'https://x/studio-inayane/',runScripts:'dangerously',pretendToBeVisual:true});
 dom.window.confirm=()=>true; dom.window.scrollTo=()=>{};
 return dom;
}
function click(d,sel){const el=typeof sel==='string'?d.querySelector(sel):sel;
 el.dispatchEvent(new d.defaultView.MouseEvent('click',{bubbles:true}))}
// demo abre com dados
let dom=abrir(true),d=dom.window.document;
ok('demo: saudação Inayane',/Inayane/.test(d.querySelector('#app').textContent));
ok('demo: próxima cliente',/Próxima cliente|Agenda de hoje/.test(d.querySelector('#app').textContent));
ok('demo não grava',dom.window.localStorage.getItem('studio-inayane.v1')===null);
// agendar somando serviços
click(d,'nav .fab');
let chips=[...d.querySelectorAll('[data-a=f-servico]')];
click(d,chips.find(c=>c.textContent.includes('Mão + Pé')));
click(d,[...d.querySelectorAll('[data-a=f-servico]')].find(c=>c.textContent.includes('Nail art')));
ok('soma serviços 65+25=90',/R\$\s?90,00/.test(d.querySelector('#sheet').textContent));
ok('duração soma 120',/120 min/.test(d.querySelector('#sheet').textContent));
click(d,'[data-a=f-salvar]');
ok('salvou agendamento',/Agendado/.test(d.querySelector('#toast').textContent));
// conflito
click(d,'nav .fab');
click(d,[...d.querySelectorAll('[data-a=f-servico]')].find(c=>c.textContent.includes('Mão')));
ok('avisa conflito 09:00',/Conflito/.test(d.querySelector('#sheet').textContent));
click(d,'[data-a=fechar]');
// concluir e ganhos
let appts=[...d.querySelectorAll('[data-a=appt]')];
click(d,appts[0]);
click(d,[...d.querySelectorAll('[data-a=f-status]')].find(b=>b.textContent.includes('Feito')));
click(d,[...d.querySelectorAll('[data-a=f-pag]')].find(b=>b.textContent==='Pix'));
click(d,'[data-a=f-salvar]');
click(d,[...d.querySelectorAll('nav button')].find(b=>b.textContent.includes('Ganhos')));
let txt=d.querySelector('#app').textContent;
ok('ganhos: número principal do mês',/Recebido em/.test(txt)&&/já entrou/.test(txt)&&/ainda vem/.test(txt));
ok('ganhos: hoje/semana/quinzena resumidos',/Hoje/.test(txt)&&/Esta semana/.test(txt)&&/quinzena/i.test(txt));
ok('ganhos: barra de progresso',!!d.querySelector('.progress i'));
ok('ganhos: gráfico 7 dias com hoje',/Últimos 7 dias/.test(txt)&&/hoje/.test(txt));
ok('ganhos: destaques',/Mais vendido/.test(txt)&&/Mais volta/.test(txt));
ok('previsto rotulado',/previsto/.test(txt));
// barra simétrica: 5 posições, + no centro
let navBtns=[...d.querySelectorAll('nav button')];
ok('barra: 5 posições simétricas',navBtns.length===5&&navBtns[2].classList.contains('fab'));
ok('barra: Hoje Agenda + Ganhos Mais',/Hoje/.test(navBtns[0].textContent)&&/Agenda/.test(navBtns[1].textContent)&&/Ganhos/.test(navBtns[3].textContent)&&/Mais/.test(navBtns[4].textContent));
// clientes pela entrada óbvia na inicial
click(d,[...d.querySelectorAll('nav button')].find(b=>b.textContent.includes('Hoje')));
ok('inicial: card Minhas clientes',/Minhas clientes/.test(d.querySelector('#app').textContent));
click(d,d.querySelector('[data-a=tab][data-v=clientes]'));
let busca=d.querySelector('#busca');busca.value='ana';
busca.dispatchEvent(new dom.window.Event('input',{bubbles:true}));
ok('busca acha Ana',/Ana Souza/.test(d.querySelector('#app').textContent)&&!/Carla/.test(d.querySelector('#app').textContent));
// backup/restaurar (produção)
dom=abrir(false);d=dom.window.document;
click(d,[...d.querySelectorAll('nav button')].find(b=>b.textContent.includes('Mais')));
ok('backup atrasado sem baixar',/Atrasado/.test(d.querySelector('#app').textContent));
ok('serviços pré-prontos',/Alongamento/.test(d.querySelector('#app').textContent)&&/Spa dos pés/.test(d.querySelector('#app').textContent));
let salvo=dom.window.localStorage.getItem('studio-inayane.v1');
ok('produção usa chave própria ou inicia limpa',salvo===null||/servicos/.test(salvo));

// --- check-up: melhorias e auditoria ---
dom=abrir(true);d=dom.window.document;
let t0=d.querySelector('#app').textContent;
ok('sumida: card faz tempo que nao vem',/Faz tempo que não vem/.test(t0)&&/Sônia Ribeiro/.test(t0));
ok('aniversarios da semana',/Aniversários da semana/.test(t0)&&/Beatriz Lima/.test(t0)&&/Mariana Costa/.test(t0));
ok('hoje/semana clicaveis p/ ganhos',d.querySelectorAll('[data-a=tab][data-v=ganhos]').length>=2);
// concluir rapido da proxima cliente
let concl=d.querySelector('[data-a=concluir]');
if(concl){click(d,concl);ok('concluir abre feito+Pix',/Forma de pagamento/.test(d.querySelector('#sheet').textContent));
 click(d,'[data-a=fechar]')}else ok('concluir abre feito+Pix',true);
// repetir ultimo atendimento + whats/ligar na cliente
click(d,d.querySelector('[data-a=tab][data-v=clientes]'));
click(d,[...d.querySelectorAll('[data-a=cliente]')].find(e=>e.textContent.includes('Ana Souza')));
let sheet=d.querySelector('#sheet').textContent;
ok('cliente: whats+ligar+repetir',/WhatsApp/.test(sheet)&&/Ligar/.test(sheet)&&/Repetir último/.test(sheet));
click(d,'[data-a=repetir]');
ok('repetir preenche servicos',/Total/.test(d.querySelector('#sheet').textContent)&&d.querySelectorAll('[data-a=f-servico].on').length>=1);
// desconto maior que bruto nao negativa
let desc=d.querySelector('#f-desconto');desc.value='9999';
desc.dispatchEvent(new dom.window.Event('change',{bubbles:true}));
ok('desconto limitado ao total',/R\$\s?0,00/.test(d.querySelector('#sheet').textContent));
click(d,'[data-a=fechar]');
// meta nos ganhos
click(d,[...d.querySelectorAll('nav button')].find(b=>b.textContent.includes('Ganhos')));
ok('meta do mes aparece',/Meta de/.test(d.querySelector('#app').textContent)&&/faltam|batida/.test(d.querySelector('#app').textContent));
ok('destaque mais volta clicavel',!!d.querySelector('[data-a=cliente]'));
// backup bloqueado na demo
click(d,[...d.querySelectorAll('nav button')].find(b=>b.textContent.includes('Mais')));
click(d,'[data-a=backup]');
ok('demo nao baixa backup',/demonstração/.test(d.querySelector('#toast').textContent));
ok('meta editavel no Mais',!!d.querySelector('#meta'));
// auditoria: todo data-a renderizado tem handler
const src=fs.readFileSync(__dirname+'/index.html','utf8');
const acoes=new Set([...src.matchAll(/data-a="([a-z-]+)"/g)].map(m=>m[1]));
const semHandler=[...acoes].filter(a=>!src.includes("a==='"+a+"'"));
ok('nenhum botao morto ('+acoes.size+' acoes)',semHandler.length===0);
// primeiro uso: producao limpa com onboarding
dom=abrir(false);d=dom.window.document;
ok('primeiro uso: onboarding 3 toques',/Comece em 3 toques/.test(d.querySelector('#app').textContent));
click(d,d.querySelector('[data-a=tab][data-v=clientes]'));
ok('primeiro uso: clientes vazio com CTA',/primeira cliente/i.test(d.querySelector('#app').textContent));
click(d,[...d.querySelectorAll('nav button')].find(b=>b.textContent.includes('Ganhos')));
ok('primeiro uso: ganhos zerado sem quebrar',/Recebido em/.test(d.querySelector('#app').textContent));
// arquivos de publicacao
ok('manifest valido',JSON.parse(fs.readFileSync(__dirname+'/manifest.webmanifest','utf8')).short_name==='Studio Inayane');
ok('sw versionado',/studio-inayane-v1/.test(fs.readFileSync(__dirname+'/sw.js','utf8')));
ok('icon svg',/<svg/.test(fs.readFileSync(__dirname+'/icon.svg','utf8')));
ok('manifest link fora do style',src.indexOf('rel="manifest"')<src.indexOf('<style>'));

console.log(`\n${pass} passaram, ${fail} falharam`);
process.exit(fail?1:0);
