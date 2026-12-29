// Cópia literal da conta de original/index.html:999-1019, só para gerar os valores esperados.
var cfg={
  baixa:{pmin:7,pmax:14,herr:45,hcut:.5,now:30,td:92},
  media:{pmin:5,pmax:9,herr:35,hcut:.4,now:55,td:94},
  boa:{pmin:3,pmax:6,herr:25,hcut:.3,now:75,td:96}
};
function compute(frota,viag,custo,horas,org){var c=cfg[org];
  var bump=Math.min(frota,120)/120*1.5+Math.min(viag,3000)/3000*2;
  var pmin=c.pmin+bump*0.45,pmax=c.pmax+bump;
  var eMin=custo*pmin/100,eMax=custo*pmax/100;
  var hrec=Math.round(horas*4*c.hcut*(1+Math.min(frota,120)/300)+viag*0.02);
  return {ecoMin:eMin,ecoMax:eMax,horas:hrec,erros:c.herr,now:c.now,td:c.td,brl:'R$ '+Math.round(eMin).toLocaleString('pt-BR')+' – R$ '+Math.round(eMax).toLocaleString('pt-BR')};}
const casos=[[12,180,80000,15,'media'],[1,10,5000,2,'media'],[120,3000,600000,80,'media'],[12,180,80000,15,'baixa'],[12,180,80000,15,'boa'],[1,10,5000,2,'baixa'],[120,3000,600000,80,'boa'],
  // Mensagem do WhatsApp com 1.200 viagens.
  [12,1200,80000,15,'media'],
  // Cada controle no extremo, com os outros no padrão.
  [1,180,80000,15,'media'],[120,180,80000,15,'media'],[12,10,80000,15,'media'],[12,3000,80000,15,'media'],
  [12,180,5000,15,'media'],[12,180,600000,15,'media'],[12,180,80000,2,'media'],[12,180,80000,80,'media']];
for(const c of casos) console.log(JSON.stringify(c), JSON.stringify(compute(...c)));
