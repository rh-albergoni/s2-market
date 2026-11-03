// Troca da lista padrão: aparelhos e planilha que já usavam a lista antiga passam a usar a nova
import {servidor,celular,wait,ok,resultado} from "./harness.mjs";
const MES=new Date().getFullYear()+"-"+String(new Date().getMonth()+1).padStart(2,"0");
const ANT=(()=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")})();
const J=(c,e)=>JSON.parse(c.ev("JSON.stringify("+e+")"));
const EST_VELHO={i1:1535,i2:165,i3:535,i4:165}, EST_NOVO={i1:1247,i2:305,i3:641,i4:277};

console.log("1. Planilha v3 com lista e valores antigos");
const velha={pessoas:3,est:EST_VELHO,idas:{i1:{est:1600,nome:"Grande"}},lista:{banana:{n:"Banana",sec:"Hortifrúti",u:"kg",o:0,q:{i1:1}}}};
const mes=m=>JSON.stringify({mes:m,cfg:{pessoas:3,est:EST_VELHO},itens:{"i1:banana":{s:"ok"}},notas:{i1:1500},extras:{},cheg:{}});
let srv=servidor({linhas:[["config",JSON.stringify(velha)],["mes:"+ANT,mes(ANT)],["mes:"+MES,mes(MES)]]});
let A=celular(srv,{nome:"Ana",hash:"#/ajustes"}), B=celular(srv,{nome:"Leo",hash:"#/ajustes"});
await wait(400); await A.sync(); await B.sync(); await wait(200); await A.sync(); await B.sync();
let e=srv.estado();
ok(!e.config.lista&&!e.config.idas&&!e.config.est,"lista e valores antigos descartados: "+JSON.stringify(e.config));
ok(e.config.padrao===2&&e.config.pessoas===3,"marca o padrão novo e mantém as pessoas");
ok(JSON.stringify(e.meses[MES].cfg.est)===JSON.stringify(EST_NOVO),"mês atual com o previsto novo");
ok(JSON.stringify(e.meses[ANT].cfg.est)===JSON.stringify(EST_VELHO)&&e.meses[ANT].notas.i1===1500,"mês passado intacto");
ok(e.meses[MES].notas.i1===1500,"valor pago no mês atual mantido");
ok(Object.keys(J(A,"cfg().lista")).length===49&&J(B,"cfg().lista").frutas,"os dois aparelhos veem a lista nova");
ok(J(B,"cfg().idas.i1").est===1247,"B vê o previsto novo");
// edição depois do reset não é desfeita
A.ev(`muda(garanteLista(),set(["config","lista","pilha"],{n:"Pilha",sec:"Outros",u:"",o:99,q:{i1:null}}))`);
await wait(300); await A.sync(); await B.sync(); await wait(200); await B.sync();
const C=celular(srv,{nome:"Bia",hash:"#/ajustes"}); await wait(400); await C.sync(); await wait(200); await C.sync();
e=srv.estado();
ok(e.config.lista?.pilha&&e.config.lista?.frutas,"item adicionado depois continua, até com aparelho novo abrindo");
A.close();B.close();C.close();

console.log("2. Planilha ainda no script v1 e depois atualizada");
srv=servidor({versao:"script-v1.gs"});
srv.gs.gravar_({mes:MES,config:{pessoas:3,est:EST_VELHO},itens:{},notas:{},extras:{},cheg:{},hist:[]});
A=celular(srv,{nome:"Ana",hash:"#/ajustes"}); await wait(300); await A.sync();
const novo=servidor(); novo.sheets.dados=srv.sheets.dados; A.w.fetch=novo.fetch("Ana");
await A.ev("(async()=>{await baixar(true)})()"); await wait(300); await A.sync(); await wait(200); await A.sync();
e=novo.estado();
ok(e.config.padrao===2&&!e.config.est,"config v1 convertida para o padrão novo: "+JSON.stringify(e.config));
ok(JSON.stringify(e.meses[MES].cfg.est)===JSON.stringify(EST_NOVO),"mês atual com o previsto novo: "+JSON.stringify(e.meses[MES].cfg.est));
A.close();
resultado();
