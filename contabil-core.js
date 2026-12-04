/* Leitura compartilhada pelo navegador e pelo Apps Script. */
function ctData(s){if(!/^\d{2}\/\d{2}\/\d{4}$/.test(s))throw Error('Data inválida');var a=s.split('/'),d=new Date(Date.UTC(+a[2],+a[1]-1,+a[0]));if(d.getUTCFullYear()!=+a[2]||d.getUTCMonth()!=+a[1]-1||d.getUTCDate()!=+a[0])throw Error('Data inválida');return a[2]+'-'+a[1]+'-'+a[0];}
function ctLerTXT(texto){
 if(typeof texto!=='string'||texto.length>700000)throw Error('Arquivo inválido ou maior que 700 KB');
 var periodo=texto.match(/NO PERIODO DE\s+(\d{2}\/\d{2}\/\d{4})\s+A\s+(\d{2}\/\d{2}\/\d{4})/),emissao=texto.match(/DATA\/HORA:\s*(\d{2}\/\d{2}\/\d{4})\s+(\d{2}:\d{2}:\d{2})/);
 if(!periodo||!emissao||!texto.includes('SALDO FISICO'))throw Error('Este arquivo não é um Mapa Diário Sintético reconhecido');
 var inicio=ctData(periodo[1]),fim=ctData(periodo[2]);if(inicio!==fim)throw Error('Importe um relatório de um único dia');ctData(emissao[1]);
 var categoria='',itens=[],vistos={};texto.replace(/\f/g,'').split(/\r?\n/).forEach(function(l,i){
 var c=l.match(/>>> CATEGORIA\s*:\s*(.+?)\s*$/);if(c){categoria=c[1];return;}
 if(!/^\s*\d+\s+/.test(l))return;
 var cab=l.slice(0,32).match(/^\s*(\d+)\s+(.+?)\s*$/);if(!cab||!categoria)throw Error('Produto inválido na linha '+(i+1));
 var pos=[47,60,73,89,102,118,132];if(pos.some(function(p){return l[p]!=='I';}))throw Error('Colunas fora do padrão na linha '+(i+1));
 var trechos=l.slice(32).split('I');if(trechos.length!==8||trechos[7].trim())throw Error('Quantidades fora do padrão');
 var valores=trechos.slice(0,7).map(function(t,j){/* CX e UNI têm posições fixas dentro de cada bloco. */
 var cortes=[10,8,8,10,8,10,8];var cx=t.slice(0,cortes[j]).trim(),un=t.slice(cortes[j]).trim();
 function n(v){if(!v)return 0;if(!/^-?\d+$/.test(v))throw Error('Quantidade inválida na linha '+(i+1));var x=Number(v);if(!Number.isSafeInteger(x))throw Error('Quantidade excessiva');return x;}
 return [n(cx),n(un)];});
 if(vistos[cab[1]])throw Error('Código repetido no relatório: '+cab[1]);vistos[cab[1]]=true;
 itens.push({codigo:cab[1],nome:cab[2],categoria:categoria,valores:valores});
 });if(!itens.length)throw Error('Nenhum produto encontrado');return {data:fim,emissao:emissao[1]+' '+emissao[2],itens:itens};
}
if(typeof module!=='undefined')module.exports={ctLerTXT,ctData};
