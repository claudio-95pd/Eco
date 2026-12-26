// i nemici del master: cercarli o inventarli, metterli in campo, farli attaccare, provare lo scontro prima di giocarlo e tenerne di pronti.
// Tutto quello che riguarda numeri e attacchi resta nel quaderno del master: ai giocatori arrivano solo i nomi e i danni che subiscono.
// quaderni/{k}/nemici/{id}: {hp,hpM,ca,tsb,b:mostro in testo,sp:{azioni già usate}} · quaderni/{k}/meta/bestie: i mostri ritoccati o inventati · quaderni/{k}/meta/scontri: gli scontri pronti
import * as B from './bestie.js';
import {prova, giudizio, medio, gsDaPf, GRADI, SCHEDE} from './prova.js';
import {bilancia, prepara, base} from './bilancia.js';
import * as MG from './incanti.js';
import * as MS from './mostro.js';
import {gi} from './icone.js';
import {ABN} from './condizioni.js';
import {cassetto, banditore, okI} from './volti.js';
import {tintaDa} from './posti.js';
import {areaDa} from './campo.js';
const AB6 = ['for', 'des', 'cos', 'int', 'sag', 'car'],
  SIG = {for: 'For', des: 'Des', cos: 'Cos', int: 'Int', sag: 'Sag', car: 'Car'},
  sg = B.sg;
export const CSS = /* css */ `
.bform {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 8px;
  align-items: center;
}
.bform .sidz {
  display: flex;
}
.bform .sidz .ck {
  border-radius: 0;
  padding: 9px 13px;
}
.bform .sidz .ck:first-child {
  border-radius: 8px 0 0 8px;
  border-right: 0;
}
.bform .sidz .ck:last-child {
  border-radius: 0 8px 8px 0;
}
.bform input {
  font: inherit;
  font-size: 16px;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid;
  border-radius: 8px;
  padding: 10px 12px;
  width: 100%;
}
.bnum {
  grid-column: 1/-1;
  display: grid;
  grid-template-columns: repeat(4, minmax(58px, 1fr)) auto;
  gap: 8px;
  align-items: end;
}
.bnum label {
  font-size: 12.5px;
  color: var(--muted);
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.bnum input {
  padding: 8px 9px;
  text-align: center;
}
.bnum .bt {
  height: 42px;
  padding: 0 18px;
}
#bst {
  margin-top: 10px;
}
#bst:empty {
  display: none;
}
.btp {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0 0 10px;
}
.btp .ck {
  padding: 5px 11px;
  font-size: 13.5px;
}
.bls {
  display: flex;
  flex-direction: column;
  max-height: min(46vh, 430px);
  overflow-y: auto;
  overscroll-behavior: contain;
  border-radius: 8px;
  background: rgba(17, 14, 22, 0.6);
  border: 1px solid rgba(var(--m-lr), 0.1);
}
.blr {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: stretch;
  border-top: 1px solid rgba(var(--m-lr), 0.07);
}
.blr:first-child {
  border-top: 0;
}
.blr > span {
  display: flex;
  align-items: stretch;
}
.blr button {
  font: inherit;
  color: inherit;
  background: none;
  border: 0;
  cursor: pointer;
  text-align: left;
  padding: 8px 12px;
}
.blr .bn b {
  display: block;
  font-weight: 700;
  font-size: 15.5px;
}
.blr .bn b em {
  font-style: normal;
  font-weight: 500;
  font-size: 12px;
  color: var(--gold);
  margin-left: 7px;
}
.blr .bn small {
  display: block;
  font-size: 13px;
  color: var(--muted);
}
.blr button:hover,
.blr button:focus-visible {
  background: rgba(227, 199, 122, 0.1);
  outline: none;
}
.blr .bq,
.blr .bx {
  width: 44px;
  text-align: center;
  font-size: 21px;
  color: var(--gold);
  padding: 0;
}
.blr .bx {
  font-size: 15px;
  color: var(--muted);
  width: 34px;
}
.blc {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--muted);
}
.blc a {
  color: inherit;
}
.blh {
  font-size: 13px;
  color: var(--muted);
  margin: 0 0 6px;
}
.blh + .bls {
  margin-bottom: 12px;
}
.bvo {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin: 0 0 10px;
  padding: 10px 12px;
  border-radius: 8px;
  background: rgba(227, 199, 122, 0.07);
  border: 1px solid rgba(227, 199, 122, 0.24);
}
.bvo > span {
  flex-basis: 100%;
  font-size: 14px;
  color: var(--muted);
}
.bvo > span b {
  color: var(--ink);
}
.bvo .bt {
  padding: 7px 13px;
  text-align: left;
  line-height: 1.15;
}
.bvo .bt small {
  display: block;
  font-weight: 400;
  font-size: 12px;
  opacity: 0.8;
}
.bpk {
  margin-top: 10px;
  padding: 12px 14px;
  border-radius: 8px;
  background: rgba(227, 199, 122, 0.07);
  border: 1px solid rgba(227, 199, 122, 0.3);
}
.bph {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.bph b {
  font:
    700 18px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold-hi);
}
.bph small {
  color: var(--muted);
  font-size: 13px;
  flex: 1;
  min-width: 120px;
}
.bfz {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--muted);
}
.bfz button {
  width: 34px;
  height: 34px;
  font-size: 18px;
  padding: 0 !important;
}
.bfz i {
  font-style: normal;
  color: var(--ink);
  min-width: 84px;
  text-align: center;
}
.baz {
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
  font-size: 14.5px;
  line-height: 1.45;
}
.baz li {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.baz li b {
  font-weight: 700;
}
.baz li span {
  color: var(--muted);
}
.bed {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) 74px minmax(0, 1fr);
  gap: 6px;
  margin-top: 8px;
}
.bed input {
  font: inherit;
  font-size: 14.5px;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid;
  border-radius: 7px;
  padding: 7px 9px;
  width: 100%;
}
.bed small {
  font-size: 12px;
  color: var(--muted);
}
.lnkb {
  font: inherit;
  font-size: 14px;
  color: var(--gold);
  background: none;
  border: 0;
  border-bottom: 1px solid rgba(227, 199, 122, 0.35);
  padding: 2px 0;
  cursor: pointer;
}
.lnkb:hover {
  color: var(--gold-hi);
}
.cmp0 {
  margin-top: 16px;
}
.cmp0 h4,
.prt h4 {
  margin: 0 0 8px;
  font:
    700 16px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold-hi);
  letter-spacing: 0.03em;
}
.cgr {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
  padding: 8px 8px 8px 12px;
  border-radius: 7px;
  background: var(--m-in);
  border-left: 3px solid #c95a48;
  margin-bottom: 6px;
}
.cgr.al {
  border-left-color: #79bf8f;
}
.cgr b {
  font-size: 16px;
}
.cgr b i {
  font-style: normal;
  color: var(--gold);
  margin-left: 7px;
}
.cgr small {
  display: block;
  font-size: 13px;
  color: var(--muted);
}
.cmp0 .cmh {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}
.cmh .lnkb {
  font:
    500 15px 'Alegreya Sans',
    sans-serif;
  letter-spacing: 0;
}
.cgr div:last-child {
  display: flex;
  gap: 4px;
}
.cgr .bt {
  width: 36px;
  height: 36px;
  padding: 0;
  font-size: 18px;
}
.csi {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
  align-items: center;
}
.prs {
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 8px;
  background: linear-gradient(90deg, color-mix(in srgb, var(--pk) 16%, transparent), transparent 80%), var(--m-in);
  border: 1px solid color-mix(in srgb, var(--pk) 45%, transparent);
}
.prs.f0 {
  --pk: #86d394;
}
.prs.f1 {
  --pk: #b9cf7a;
}
.prs.f2 {
  --pk: #e3c77a;
}
.prs.f3 {
  --pk: #e8975a;
}
.prs.f4 {
  --pk: #e2786b;
}
.prs h4 {
  margin: 0;
  font:
    700 22px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--pk);
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: baseline;
  flex-wrap: wrap;
}
.prs h4 small {
  font:
    500 14px 'Alegreya Sans',
    sans-serif;
  color: var(--muted);
}
.prb {
  height: 10px;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.45);
  margin: 10px 0 8px;
  overflow: hidden;
}
.prb i {
  display: block;
  height: 100%;
  background: var(--pk);
  border-radius: 6px;
}
.prs p {
  margin: 6px 0 0;
  font-size: 15px;
  line-height: 1.45;
}
.prs p.note {
  font-size: 13px;
}
.prs .vr {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  margin-top: 8px;
  font-size: 14.5px;
  color: var(--muted);
}
.prs .vr b {
  color: var(--ink);
}
.prs h4 small {
  flex-basis: auto;
}
.prd {
  margin: 2px 0 0;
  font-size: 14.5px;
  color: var(--muted);
}
.dif {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
}
.dif > span {
  font-size: 14px;
  color: var(--muted);
  margin-right: 2px;
}
.prs.f5 {
  --pk: #c4504a;
}
.dif .ck {
  padding: 6px 11px;
  font-size: 14px;
  border-color: color-mix(in srgb, var(--dk) 45%, transparent);
}
.dif .ck::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--dk);
  flex: none;
}
.dif .ck.on {
  background: color-mix(in srgb, var(--dk) 20%, transparent);
  border-color: var(--dk);
  color: var(--ink);
  font-weight: 700;
}
.dif .d0 {
  --dk: #86d394;
}
.dif .d1 {
  --dk: #b9cf7a;
}
.dif .d2 {
  --dk: #e3c77a;
}
.dif .d3 {
  --dk: #e8975a;
}
.dif .d4 {
  --dk: #e2786b;
}
.dif .ck[disabled] {
  opacity: 0.5;
  cursor: default;
}
.bil {
  margin: 10px 0 0;
  padding: 9px 12px;
  border-radius: 7px;
  background: rgba(227, 199, 122, 0.09);
  border-left: 3px solid var(--gold);
  font-size: 15px;
  line-height: 1.4;
  display: flex;
  gap: 6px 14px;
  flex-wrap: wrap;
  align-items: baseline;
}
.bil span {
  flex: 1;
  min-width: 200px;
}
.ppr {
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 8px;
  background: rgba(227, 199, 122, 0.06);
  border: 1px solid rgba(227, 199, 122, 0.28);
}
.ppr h4 {
  margin: 0 0 10px;
  font:
    700 17px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold-hi);
}
.ppr .crow + .crow {
  margin-top: 9px;
}
.ppr .crow .lb {
  min-width: 62px;
}
.ppr .crow .ck {
  padding: 6px 11px;
  font-size: 14px;
}
.ppr .dif {
  margin-top: 9px;
}
.ppr .dif > span {
  min-width: 60px;
  font-size: 13px;
}
.sit {
  margin: 0 0 10px;
  padding: 11px 14px;
  border-radius: 8px;
  background: rgba(227, 199, 122, 0.08);
  border: 1px solid rgba(227, 199, 122, 0.28);
  font-size: 15.5px;
  line-height: 1.45;
}
.sit b {
  display: block;
  font:
    700 18px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold-hi);
}
.sit p {
  margin: 3px 0 8px;
}
.nmg {
  margin-top: 14px;
  padding-top: 10px;
  border-top: 1px solid rgba(var(--m-lr), 0.1);
}
.nmg h5 {
  margin: 0 0 6px;
  font:
    700 15px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold);
}
.nmg h5 small {
  font:
    500 13px 'Alegreya Sans',
    sans-serif;
  color: var(--muted);
  margin-left: 8px;
}
.nmr {
  display: flex;
  flex-wrap: wrap;
  gap: 3px 12px;
  align-items: baseline;
  padding: 3px 0;
  font-size: 15px;
}
.nmr > span {
  color: var(--muted);
  font-size: 13px;
  min-width: 104px;
}
.nmr button {
  font: inherit;
  color: var(--ink);
  background: none;
  border: 0;
  border-bottom: 1px dotted rgba(227, 199, 122, 0.55);
  padding: 2px 0;
  cursor: pointer;
}
.nmr button:hover {
  color: var(--gold-hi);
}
.nmr button.on {
  color: var(--gold-hi);
  font-weight: 700;
  border-bottom-style: solid;
}
.nmr.fin button {
  opacity: 0.5;
}
.nmg .mgc {
  margin: 8px 0 4px;
}
.nmc {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin: 2px 0 8px;
}
.nmc .ck {
  padding: 5px 10px;
  font-size: 13.5px;
}
.prt {
  margin-top: 18px;
}
.ppl {
  margin: 12px 0 14px;
}
.qq .prt,
.qq .ppr,
.qq .ppl {
  display: none;
}
.pro {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 6px 6px 12px;
  border-radius: 7px;
  background: var(--m-in);
  margin-bottom: 6px;
}
.pro div {
  flex: 1;
  min-width: 0;
}
.pro b {
  display: block;
  font-size: 15.5px;
}
.pro small {
  font-size: 13px;
  color: var(--muted);
}
/* un capo: quello che può fare nei turni degli altri */
.cap {
  margin: 0 0 12px;
  padding: 12px 14px;
  border-radius: 9px;
  border: 1px solid rgba(232, 151, 90, 0.5);
  background: linear-gradient(100deg, rgba(232, 120, 70, 0.16), rgba(232, 120, 70, 0.03));
}
.cph2 {
  display: flex;
  align-items: center;
  gap: 6px 10px;
  flex-wrap: wrap;
}
.cph2 b {
  font:
    700 18px 'Alegreya SC',
    Georgia,
    serif;
  color: #f3b583;
}
.cph2 span {
  font-size: 14.5px;
  color: var(--muted);
  flex: 1;
  min-width: 150px;
}
.pzi {
  display: inline-flex;
  gap: 5px;
  vertical-align: middle;
}
.pzi i {
  width: 11px;
  height: 11px;
  transform: rotate(45deg);
  border: 1px solid #f1a04c;
  margin: 0 2px;
}
.pzi i.f {
  background: #f1a04c;
  box-shadow: 0 0 6px -1px #f1a04c;
}
.nle {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid rgba(var(--m-lr), 0.1);
}
.nle h5 {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin: 0;
  font:
    700 15px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold);
}
.nle h5 .lnkb {
  margin-left: auto;
  font-family: 'Alegreya Sans', sans-serif;
  font-weight: 500;
}
.nle .nat,
.cap .nat {
  margin-top: 8px;
}
.ntt {
  margin: 0 0 9px;
  padding: 0 0 8px;
  border-bottom: 1px solid rgba(var(--m-lr), 0.1);
  color: var(--gold-hi);
  font-size: 15px;
  line-height: 1.4;
}
.qm {
  opacity: 0.72;
  font-size: 13px;
  margin-left: 3px;
}
.na em.nlo {
  color: #f0a99f;
}
.nag {
  margin-top: 10px;
}
.nag .crow input.grow {
  min-width: 170px;
  font-size: 15px;
  padding: 8px 10px;
}
.nag .crow + .crow {
  margin-top: 8px;
}
/* la scheda di un nemico, aperta sotto la sua riga */
.nsc {
  margin: -6px 0 4px;
  padding: 12px 14px 14px;
  border-radius: 0 0 9px 9px;
  background: var(--m-s1b);
  border: 1px solid rgba(208, 87, 74, 0.35);
  border-top: 0;
  font-size: 15px;
}
.nsc.al {
  border-color: rgba(111, 191, 138, 0.35);
}
.nst {
  font-size: 13.5px;
  color: var(--muted);
  line-height: 1.45;
  margin-bottom: 8px;
}
.nst b {
  color: var(--ink);
  font-weight: 600;
}
.nsc .crow {
  margin-top: 7px;
}
.nsc .crow .lb {
  min-width: 36px;
}
.nsc .crow .ck {
  padding: 6px 11px;
  font-size: 14px;
}
.nsc .crow input[type='number'] {
  width: 92px;
  font-size: 14px;
  padding: 6px 9px;
}
.nat {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 7px;
  margin-top: 10px;
}
.na {
  display: grid;
  grid-template-columns: 26px minmax(0, 1fr);
  gap: 1px 9px;
  align-items: center;
  font: inherit;
  text-align: left;
  color: var(--ink);
  background: none;
  border: 1px solid transparent;
  border-image: url(arte/dorea-tasto.webp) 42 fill/13px/1px round;
  padding: 9px 12px;
  cursor: pointer;
  transition: filter 0.15s;
}
.na:hover {
  filter: brightness(1.3);
}
.na:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}
.na svg {
  grid-row: 1/3;
  width: 24px;
  height: 24px;
  color: var(--gold);
}
.na b {
  font-weight: 700;
  font-size: 15.5px;
  line-height: 1.15;
}
.na b em {
  font-style: normal;
  font-weight: 500;
  font-size: 12.5px;
  color: var(--gold);
  margin-left: 6px;
}
.na small {
  font-size: 13px;
  color: var(--muted);
  line-height: 1.25;
}
.na.usd {
  opacity: 0.5;
}
.nmu {
  margin: 10px 0 0;
  font-size: 14px;
  color: var(--muted);
  line-height: 1.4;
}
.nre {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nr {
  padding: 9px 12px;
  border-radius: 7px;
  background: rgba(0, 0, 0, 0.28);
  border-left: 3px solid var(--rk, #8a8094);
}
.nr.si {
  --rk: #e2786b;
}
.nr.cr {
  --rk: #f4dfa0;
}
.nr.no {
  --rk: #6d6478;
}
.nr .t {
  line-height: 1.35;
}
.nr .t b {
  font-weight: 700;
}
.nr .t small {
  color: var(--muted);
  font-size: 13px;
}
.nr .do {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 7px;
}
.nr .do input {
  width: 72px;
  font:
    700 17px 'Alegreya SC',
    Georgia,
    serif;
  text-align: center;
  color: var(--ink);
  background: var(--m-s1);
  border: 1px solid;
  border-radius: 7px;
  padding: 5px;
}
.nr .do .bt {
  padding: 7px 12px;
  font-size: 14px;
}
.nr .x {
  font-size: 13.5px;
  color: var(--muted);
  margin-top: 5px;
  line-height: 1.4;
}
.nsc details {
  margin-top: 10px;
}
.nsc summary {
  cursor: pointer;
  color: var(--gold);
  font-size: 14.5px;
  padding: 3px 0;
}
.nsc details p {
  margin: 7px 0 0;
  font-size: 14px;
  line-height: 1.45;
}
.nsc details p b {
  color: var(--gold-hi);
  font-weight: 600;
}
.nsv {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 10px;
  align-items: center;
}
.nsv .lb {
  font-size: 13px;
  color: var(--muted);
  margin-right: 3px;
}
.nsv button {
  font: inherit;
  font-size: 13.5px;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid rgba(var(--m-lr), 0.16);
  border-radius: 6px;
  padding: 5px 9px;
  cursor: pointer;
}
.nsv button:hover {
  border-color: var(--gold);
}
.nsv button b {
  color: var(--gold-hi);
  margin-left: 3px;
}
.nft {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 12px;
  align-items: center;
}
@container cassa (max-width:460px) {
  .bform {
    grid-template-columns: minmax(0, 1fr);
  }
  .bnum {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .bnum .bt {
    grid-column: 1/-1;
  }
}
`;
const VIA = [
  'Bandito',
  'Guardia',
  'Malvivente',
  'Cultista',
  'Spia',
  'Goblin',
  'Lupo',
  'Zombi',
  'Scheletro',
  'Ghoul',
  'Ragno gigante',
  'Sciame di topi',
  'Orsogufo',
  'Ogre',
  'Veterano',
  'Mago'
];
const PALE = {Accecato: 1, Paralizzato: 1, Pietrificato: 1, Stordito: 1, Trattenuto: 1, 'Privo di sensi': 1},
  PEGGIO = {Accecato: 1, Avvelenato: 1, Prono: 1, Spaventato: 1, Trattenuto: 1};
export function master(X) {
  const {F, D, R, PG, esc, rid, getKey, draw, short} = X;
  const S = () => X.stato(),
    nemOf = id => X.nem()[id] || {},
    gF = f => {
      const e = R.querySelector(`[data-f="${f}"]`);
      return e ? e.value.trim() : '';
    },
    sF = (f, v) => {
      const e = R.querySelector(`[data-f="${f}"]`);
      if (e) e.value = v;
    };
  const dadi = l => (l || []).map(x => x[0].replace('-', '−') + (x[1] ? ` ${x[1]}` : '')).join(' + '),
    liv = () => {
      const l = PG.map(p => X.pg()[p.id] && X.pg()[p.id].sum)
        .filter(Boolean)
        .map(s => s.L);
      return l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 3;
    };
  let pick = null,
    tipo = '',
    tutti = false,
    sfo = false,
    rit = false,
    PR = null,
    oggi = false,
    busy = false,
    salva = false; // il mostro scelto, il filtro, gli attacchi da ritoccare, l'ultima prova
  let MIEI = {},
    SCO = {},
    open = '',
    turnoDi = '',
    tg = new Set(),
    piu = false,
    modo = 'auto',
    res = [],
    ned = '';
  // ---- i mostri ritoccati e gli scontri pronti: nel quaderno privato, o su questo computer se manca la parola
  const LK = 'eco-bestie',
    ls = (k, v) => {
      try {
        if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null');
        localStorage.setItem(k, JSON.stringify(v));
      } catch (e) {
        return null;
      }
    };
  const nkey = n =>
    B.norm(n)
      .replace(/\s+\d+$/, '')
      .replace(/[.#$/[\]]/g, ' ')
      .slice(0, 60) || 'x';
  function keepB() {
    const T = Object.entries(MIEI),
      l = T.filter(x => x[1].fx).concat(
        T.filter(x => !x[1].fx)
          .sort((a, b) => (b[1].at || 0) - (a[1].at || 0))
          .slice(0, 60)
      );
    MIEI = Object.fromEntries(l);
    dispatchEvent(new Event('eco-bestie'));
    const k = getKey();
    if (k) F.setDoc(D('quaderni', k, 'meta', 'bestie'), {m: MIEI}).catch(() => {});
    else ls(LK, MIEI);
  }
  function keepS() {
    const k = getKey();
    if (k) F.setDoc(D('quaderni', k, 'meta', 'scontri'), {s: SCO}).catch(() => {});
    else ls('eco-scontri', SCO);
  }
  let un = [];
  function keyed() {
    un.forEach(f => f());
    un = [];
    const k = getKey();
    MIEI = ls(LK) || {};
    SCO = ls('eco-scontri') || {};
    if (k) {
      const L = MIEI,
        LS = SCO;
      un = [
        F.onSnapshot(
          D('quaderni', k, 'meta', 'bestie'),
          d => {
            MIEI = Object.assign({}, L, (d.exists() && d.data().m) || {});
            dispatchEvent(new Event('eco-bestie'));
            draw();
            lista();
          },
          () => {}
        ),
        F.onSnapshot(
          D('quaderni', k, 'meta', 'scontri'),
          d => {
            SCO = Object.assign({}, LS, (d.exists() && d.data().s) || {});
            draw();
          },
          () => {}
        )
      ];
    }
  }
  keyed();
  X.onKey(keyed);
  const PJ = {};
  const testo = j => {
    if (!j) return null;
    if (PJ[j]) return PJ[j];
    try {
      return (PJ[j] = JSON.parse(j));
    } catch (e) {
      return null;
    }
  };
  const blk = id => testo(nemOf(id).b);
  const miei = () => {
    const o = Object.assign({}, MIEI),
      V = X.known();
    Object.keys(V).forEach(k => {
      const n = nkey(V[k].n || k);
      if (!o[n]) o[n] = {n: V[k].n || k, hp: V[k].hp, ca: V[k].ca, mod: V[k].mod, at: 1};
    });
    return o;
  };
  const deiMiei = q => {
    const k = B.norm(q);
    return Object.values(miei())
      .filter(x => !k || ` ${B.norm(x.n)}`.includes(` ${k}`))
      .sort((a, b) => (b.at || 0) - (a.at || 0));
  };
  // quelli scritti o ritoccati nel bestiario: fx vuol dire «tenuto apposta», cx la voce del Codex che ne parla
  const bestie = {
    tutti: miei,
    chiave: nkey,
    salva(b, o) {
      o = o || {};
      const k = o.k || nkey(b.n),
        y = Object.assign({}, MIEI),
        x0 = MIEI[o.via] || MIEI[k] || {},
        vo = {}; // im: l'illustrazione, nv: non mostrarla sul tablet
      const im = o.im === undefined ? x0.im : o.im,
        nv = o.nv === undefined ? x0.nv : o.nv;
      if (im) vo.im = im;
      if (nv) vo.nv = 1;
      if (o.via && o.via !== k) delete y[o.via];
      y[k] = b
        ? Object.assign(
            {n: b.n, hp: b.pf, ca: b.ca, mod: B.mod(b, 'des'), at: Date.now(), fx: 1, b: JSON.stringify(b)},
            vo,
            o.cx ? {cx: o.cx} : y[k] && y[k].cx ? {cx: y[k].cx} : {}
          )
        : Object.assign({}, miei()[k], o.cx ? {cx: o.cx} : {}, {at: Date.now()});
      if (JSON.stringify(y).length > 880000) return false;
      MIEI = y;
      keepB();
      lista();
      return true;
    },
    togli(k) {
      const y = Object.assign({}, MIEI);
      delete y[k];
      MIEI = y;
      X.forget(k);
      keepB();
      draw();
      lista();
    }
  };
  // ---- il volto di un nemico: l'illustrazione del bestiario, o quella della sua voce del Codex se i giocatori la vedono già
  const CB = cassetto('bi-', {F, db: X.db, table: X.table, getKey});
  bestie.volti = CB;
  const voceDi = (n, cx) => {
    const L = window.__cxAll ? window.__cxAll() : [],
      k = nkey(n);
    return (
      L.find(e => cx && e.id === cx) ||
      L.find(e => (e.c === 'mostri' || e.c === 'personaggi') && (nkey(e.t) === k || (e.al || []).some(a => nkey(a) === k)))
    );
  };
  const volto = n => {
    const x = MIEI[nkey(n)] || {};
    if (x.nv) return null;
    if (x.im) return {s: `b${x.im}`, img: () => CB.leggi(x.im)};
    const e = voceDi(n, x.cx);
    return e && e.st === 'pub' && okI(e.img) ? {s: `c${e.id}.${e.img.length}`, img: () => Promise.resolve(e.img)} : null;
  };
  bestie.voce = voceDi;
  const annuncia = banditore({F, D, volto});
  let lib = false;
  const chiama = () => {
    if (lib) return;
    lib = true;
    B.load()
      .then(() => {
        draw();
        lista();
      })
      .catch(() => {
        lib = false;
        const e = R.querySelector('#bst');
        if (e) e.innerHTML = '<p class="blh">Il bestiario non si è caricato: controlla la rete. Intanto puoi scrivere i numeri a mano.</p>';
      });
  };

  // ---- cercare: la lista si aggiorna mentre si scrive, senza ridisegnare il resto
  const row = (b, i, src, x) =>
    `<div class="blr"><button type="button" class="bn" data-bm="${esc(`${src}|${i}`)}"><b>${esc(b.n)}` +
    (src === 'mio' ? '<em>tuo</em>' : '') +
    '</b><small>' +
    esc(b.az || b.ca ? (b.az ? B.riga(b) : [b.ca && `CA ${b.ca}`, b.pf && `${b.pf} PF`].filter(Boolean).join(' · ')) : x || '') +
    '</small></button><span>' +
    (src === 'mio'
      ? `<button type="button" class="bx" data-bdel="${esc(i)}" aria-label="Dimentica ${esc(b.n)}" title="Dimentica">✕</button>`
      : '') +
    `<button type="button" class="bq" data-bq="${esc(`${src}|${i}`)}" aria-label="Aggiungi subito ${esc(b.n)}" title="Aggiungi subito">+</button></span></div>`;
  const mioB = x => {
    const b = testo(x.b);
    return b ? Object.assign({}, b, {n: x.n, ca: x.ca || b.ca, pf: x.hp || b.pf}) : {n: x.n, ca: x.ca, pf: x.hp};
  };
  function lista() {
    const E = R.querySelector('#bst');
    if (!E) return;
    if (pick && !pick.volo) {
      E.innerHTML = E._h = '';
      return;
    }
    if (!B.ready()) {
      if (!lib) E.innerHTML = '';
      chiama();
      return;
    }
    const q = gF('nn'),
      L = liv();
    R.classList.toggle('qq', !!q);
    let h = '';
    if (!q && !pick && !sfo && gruppi().length && !(S() && S().on)) {
      const x = '<button type="button" class="lnkb" data-bsf>Sfoglia i mostri</button>';
      if (E._h !== x) E.innerHTML = E._h = x;
      return;
    }
    const M = deiMiei(q);
    if (q && !B.esatto(q) && !M.some(x => nkey(x.n) === nkey(q)))
      h +=
        `<div class="bvo"><span><b>«${esc(q)}»</b> al volo: scegli quanto conta, i numeri sono quelli adatti a un gruppo di ${L}° livello.</span>` +
        B.MISURE.map(
          ([k, n, d]) =>
            '<button type="button" class="bt' + (pick && pick.volo === k ? ' on' : '') + `" data-bv="${k}">${n}<small>${d}</small></button>`
        ).join('') +
        '</div>';
    if (q) {
      const T = B.cerca(q, 40),
        k = B.norm(q),
        cx = (window.__cxAll ? window.__cxAll() : [])
          .filter(
            x =>
              x.t &&
              (x.c === 'personaggi' || x.c === 'mostri') &&
              ` ${B.norm(x.t)}`.includes(` ${k}`) &&
              nkey(x.t) !== nkey(q) &&
              !M.some(y => nkey(y.n) === nkey(x.t))
          )
          .slice(0, 6),
        r = cx
          .map(
            x =>
              `<div class="blr"><button type="button" class="bn" data-bcx="${esc(x.t)}"><b>${esc(x.t)}<em>dal Codex</em></b><small>prende il nome, poi scegli quanto conta</small></button></div>`
          )
          .concat(
            M.map(x => row(mioB(x), nkey(x.n), 'mio')),
            T.map(b => row(b, b._, 'srd'))
          );
      if (r.length && !pick)
        h +=
          '<p class="blh">' +
          (T.length ? 'Oppure parti da uno già pronto: il nome che hai scritto resta.' : '') +
          `</p><div class="bls">${r.join('')}</div>`;
    } else if (!pick) {
      h +=
        '<div class="btp"><button type="button" class="ck' +
        (tipo ? '' : ' on') +
        '" data-bt="">Pronti da usare</button>' +
        B.TIPI.map(([k, n]) => '<button type="button" class="ck' + (tipo === k ? ' on' : '') + `" data-bt="${k}">${n}</button>`).join('') +
        '</div>';
      if (tipo) {
        const T = B.diTipo(tipo, tutti ? null : L + 2),
          tot = B.diTipo(tipo).length;
        h +=
          '<div class="bls">' +
          T.map(b => row(b, b._, 'srd')).join('') +
          '</div>' +
          (tot > T.length
            ? `<button type="button" class="lnkb" data-btt="1" style="margin-top:8px">Mostra anche i ${tot - T.length} più forti</button>`
            : '');
      } else {
        if (M.length)
          h +=
            '<p class="blh">I tuoi</p><div class="bls">' +
            M.slice(0, 12)
              .map(x => row(mioB(x), nkey(x.n), 'mio'))
              .join('') +
            '</div>';
        h +=
          '<p class="blh">Dal più debole al più forte</p><div class="bls">' +
          VIA.map(n => B.esatto(n))
            .filter(Boolean)
            .sort((a, b) => a.gs - b.gs)
            .map(b => row(b, b._, 'srd'))
            .join('') +
          '</div>';
      }
      h +=
        '<p class="blc">Mostri dal System Reference Document 5.1 di Wizards of the Coast, CC BY 4.0. <a href="arte/CREDITI.md" target="_blank" rel="noopener">Crediti</a></p>';
    }
    const o = E.querySelector('.bls'),
      y = o ? o.scrollTop : 0;
    if (E._h !== h) {
      E._h = h;
      const same = E.dataset.k === `${q}|${tipo}`;
      E.dataset.k = `${q}|${tipo}`;
      E.innerHTML = h;
      const n = E.querySelector('.bls');
      if (n && same) n.scrollTop = y;
    }
  }
  const trova = s => {
    const i = s.indexOf('|'),
      src = s.slice(0, i),
      k = s.slice(i + 1);
    if (src === 'mio') {
      const x = miei()[k];
      return x ? {b: mioB(x), src: 'mio', mod: x.mod} : null;
    }
    const b = B.ready() && B.ready().m.find(y => y._ === k);
    return b ? {b, src: 'srd'} : null;
  };
  function scegli(o, volo) {
    pick = {b: o.b, src: o.src, s: 0, volo: volo || '', mod: o.mod};
    rit = false;
    const nome = gF('nn'),
      cur = o.b;
    if (!nome || B.norm(cur.n).includes(B.norm(nome)) || o.src === 'mio') sF('nn', cur.n);
    numeri();
    draw();
    lista();
    const q = R.querySelector('[data-f="nq"]');
    if (q && !volo) q.focus({preventScroll: true});
  }
  // dalla ricerca: il mostro già scelto, con i suoi numeri nel modulo
  function prendi(n) {
    const k = nkey(n),
      x = miei()[k];
    const vai = () => {
      const b = B.ready() && B.esatto(n);
      sF('nn', '');
      if (b && !(x && x.fx)) scegli({b, src: 'srd'});
      else if (x) scegli({b: mioB(x), src: 'mio', mod: x.mod});
      else {
        sF('nn', n);
        lista();
      }
    };
    if (B.ready()) vai();
    else
      B.load()
        .then(vai)
        .catch(() => {
          sF('nn', n);
        });
  }
  const forte = () => pick && (pick.b.az ? B.scala(pick.b, pick.s) : B.copia(pick.b));
  const numeri = () => {
    const b = forte();
    if (!b) return;
    sF('np', b.pf || '');
    sF('nc', b.ca || '');
    sF('ni', pick.mod != null && pick.mod !== '' ? pick.mod : b.c ? B.mod(b, 'des') : '');
  };
  const uno = a =>
    `<b>${esc(a.n)}</b><span>` +
    (a.k === 's'
      ? a.dc
        ? `TS ${ABN[a.dc[0]]} CD ${a.dc[1]}` + (a.d ? ` · ${dadi(a.d)}` + (a.dc[2] ? ', metà se riesce' : '') : '')
        : ''
      : `${sg(a.b)} a colpire · ${dadi(a.d)}`) +
    (a.u ? ` · ${esc(a.u)}` : '') +
    '</span>';
  const editor = (b, p) =>
    '<div class="bed"><small>Attacco</small><small>Colpire o CD</small><small>Danni</small>' +
    b.az
      .map(
        (a, i) =>
          `<input data-f="${p}n:${i}" value="${esc(a.n)}" aria-label="Nome dell’attacco"><input data-f="${p}b:${i}" type="number" value="` +
          (a.k === 's' ? (a.dc ? a.dc[1] : '') : a.b) +
          `" aria-label="Bonus per colpire o CD"><input data-f="${p}d:${i}" value="` +
          esc(a.d && a.d[0] ? a.d[0][0] : '') +
          '" placeholder="es. 2d6+3" aria-label="Danni">'
      )
      .join('') +
    '</div>';
  function daEditor(b, p) {
    b.az.forEach((a, i) => {
      const e = R.querySelector(`[data-f="${p}n:${i}"]`);
      if (!e) return;
      if (e.value.trim()) a.n = e.value.trim().slice(0, 40);
      const v = parseInt(gF(`${p}b:${i}`), 10);
      if (!isNaN(v)) {
        if (a.k === 's') {
          if (a.dc) a.dc[1] = v;
        } else a.b = v;
      }
      const d = gF(`${p}d:${i}`).replace(/\s/g, '');
      if (d && B.okDadi(d)) {
        if (a.d && a.d[0]) a.d[0][0] = d;
        else a.d = [[d, '']];
      }
    });
    return b;
  }
  function form() {
    const al = X.side() === 'al';
    let h =
      '<div class="bform"><div class="sidz"><span class="ck side np' +
      (al ? '' : ' on') +
      '" data-side="np">Nemici</span><span class="ck side al' +
      (al ? ' on' : '') +
      '" data-side="al">Alleati</span></div><input data-f="nn" autocomplete="off" placeholder="' +
      (al ? 'Chi sta col gruppo? Un nome o un mostro' : 'Chi c’è? Un nome o un mostro') +
      '" aria-label="' +
      (al ? 'Nome dell’alleato' : 'Nome del nemico') +
      '">' +
      '<div class="bnum"><label>PF<input type="number" data-f="np" min="1"></label><label>CA<input type="number" data-f="nc" min="1"></label><label>Iniziativa<input type="number" data-f="ni" placeholder="+0" aria-label="Modificatore di iniziativa"></label><label>Quanti<input type="number" data-f="nq" placeholder="1" min="1" max="12"></label><button class="bt gold" id="addn" type="button">Aggiungi</button></div></div>';
    if (pick) {
      const b = forte();
      h +=
        '<div class="bpk"><div class="bph"><b>' +
        esc(pick.volo ? 'Al volo' : pick.b.n) +
        '</b><small>' +
        esc((b.i || '') + (b.gs != null ? ` · GS ${B.gsTxt(b.gs)}` : '')) +
        '</small>' +
        (pick.volo ? '' : `<button type="button" class="lnkb" data-bsc="${esc(pick.b.n)}">Leggi la scheda</button>`) +
        (b.az
          ? '<span class="bfz"><button type="button" class="bt" data-bs="-1" aria-label="Più debole"' +
            (pick.s <= -2 ? ' disabled' : '') +
            '>−</button><i>' +
            (pick.s
              ? pick.s > 0
                ? 'più forte' + (pick.s > 1 ? ` ×${pick.s}` : '')
                : 'più debole' + (pick.s < -1 ? ' ×2' : '')
              : 'forza giusta') +
            '</i><button type="button" class="bt" data-bs="1" aria-label="Più forte"' +
            (pick.s >= 4 ? ' disabled' : '') +
            '>+</button></span>'
          : '') +
        '<button type="button" class="bx" data-bno style="font-size:16px;padding:6px 8px;background:none;border:0;color:var(--muted);cursor:pointer" aria-label="Togli il mostro scelto">✕</button></div>';
      if (b.az) {
        h +=
          '<ul class="baz">' +
          (b.mm && b.mm.length
            ? '<li><b>' +
              (n => (n > 1 ? `${n} attacchi` : 'Un attacco'))(B.turno(b).reduce((t, x) => t + x[1], 0)) +
              '</b><span>per turno</span></li>'
            : '') +
          b.az.map(a => `<li>${uno(a)}</li>`).join('') +
          '</ul>';
        h += rit
          ? editor(b, 'pa')
          : '<p style="margin:8px 0 0"><button type="button" class="lnkb" data-brit>Ritocca gli attacchi</button></p>';
      }
      h += '</div>';
    }
    const vuoto = !((X.stato() && X.stato().on) || pick || gruppi().length);
    return h + (vuoto ? tolH() + preparaH() : '') + '<div id="bst"></div>' + (vuoto ? pronti() : '');
  }
  // ---- mettere in campo
  function campoAdd(n, side, q, hp, ca, m, b) {
    const st = S(),
      o = ((st && st.order) || []).slice(),
      base = n.replace(/\s+\d+$/, ''),
      nums = o.map(x => {
        const y = x.n.match(/^(.*?)(?:\s+(\d+))?$/);
        return y && y[1] === base ? +(y[2] || 1) : 0;
      }),
      st0 = n === base ? Math.max(0, ...nums) : 0,
      js = b ? JSON.stringify(Object.assign({}, b, {n: base})) : '';
    // se ce n'è già uno con lo stesso nome la numerazione continua: Lupo, Lupo 2, Lupo 3
    for (let i = 0; i < q; i++) {
      const id = `${side}:${rid()}${i}`,
        nm = q > 1 || st0 ? `${n} ${st0 + i + 1}` : n;
      o.push({id, n: nm, ini: B.d20() + m, st: hp ? 'ok' : ''});
      if (hp || js) X.saveNem(id.slice(3), Object.assign({hp: hp || 0, hpM: hp || 0, ca: ca || 0}, js ? {b: js} : {}));
    }
    PR = BAL = TOL = null;
    X.setOrder(o, st && st.on ? undefined : {on: false});
  }
  function aggiungi() {
    const n = gF('nn');
    if (!n) return;
    const q = Math.max(1, Math.min(12, +gF('nq') || 1)),
      hp = +gF('np') || 0,
      ca = +gF('nc') || 0,
      m = +gF('ni') || 0;
    let b = pick && pick.b.az ? forte() : null;
    if (!b && !pick) {
      const x = miei()[nkey(n)];
      if (x && x.b) b = mioB(x);
      else if (B.ready()) {
        const e = B.esatto(n);
        if (e) b = B.copia(e);
      }
    }
    if (b) {
      b = rit ? daEditor(b, 'pa') : b;
      if (hp) b.pf = hp;
      if (ca) b.ca = ca;
      b.n = n;
    }
    const HP = hp || (b ? b.pf : 0),
      CA = ca || (b ? b.ca : 0),
      M = gF('ni') !== '' ? m : b ? B.mod(b, 'des') : 0;
    // resta fra i tuoi solo quello che non si ritroverebbe uguale nel bestiario
    const o = b && B.ready() && B.esatto(n);
    if (HP && !(o && o.pf === HP && o.ca === CA && !(pick && pick.s) && !rit) && !(MIEI[nkey(n)] && MIEI[nkey(n)].fx)) {
      const k = nkey(n);
      MIEI = Object.assign({}, MIEI, {
        [k]: Object.assign({n: n.replace(/\s+\d+$/, ''), hp: HP, ca: CA, mod: M, at: Date.now()}, b ? {b: JSON.stringify(b)} : {})
      });
      keepB();
    }
    ['nn', 'np', 'nc', 'ni', 'nq'].forEach(f => sF(f, ''));
    pick = null;
    rit = false;
    sfo = false;
    campoAdd(n, X.side(), q, HP, CA, M, b);
    lista();
    const i = R.querySelector('[data-f="nn"]');
    if (i && matchMedia('(hover:hover)').matches) i.focus({preventScroll: true});
  }
  const gruppi = () => {
    const o = (S() && S().order) || [],
      g = [];
    o.forEach(e => {
      if (e.id.startsWith('pg:')) return;
      const n = e.n.replace(/\s+\d+$/, ''),
        side = e.id.slice(0, 2),
        x = g.find(y => y.n === n && y.side === side && (nemOf(y.ids[0].slice(3)).b || '') === (nemOf(e.id.slice(3)).b || ''));
      if (x) x.ids.push(e.id);
      else g.push({n, side, ids: [e.id]});
    });
    return g;
  };
  function campo() {
    const g = gruppi();
    if (!g.length) return '';
    let h =
      `<div class="cmp0">${sitH()}<h4 class="cmh">In campo<button type="button" class="lnkb" data-svu>Svuota</button></h4>` +
      g
        .map((x, i) => {
          const n = nemOf(x.ids[0].slice(3)),
            b = testo(n.b);
          return (
            `<div class="cgr ${x.side}"><div><b>${esc(x.n)}` +
            (x.ids.length > 1 ? `<i>×${x.ids.length}</i>` : '') +
            '</b><small>' +
            esc(
              (x.side === 'al' ? 'alleato · ' : '') +
                (b
                  ? B.riga(Object.assign({}, b, {ca: n.ca || b.ca, pf: n.hpM || b.pf}))
                  : [n.ca && `CA ${n.ca}`, n.hpM && `${n.hpM} PF`].filter(Boolean).join(' · ') || 'senza numeri')
            ) +
            `</small></div><div><button type="button" class="bt" data-gm="${i}" aria-label="Togli un ${esc(x.n)}">−</button><button type="button" class="bt" data-gp="${i}" aria-label="Aggiungi un altro ${esc(x.n)}">+</button><button type="button" class="bt ghost" data-gx="${i}" title="Togli" aria-label="Togli ` +
            (x.ids.length > 1 ? 'tutti: ' : '') +
            `${esc(x.n)}">✕</button></div></div>`
          );
        })
        .join('') +
      tolH();
    h +=
      '<div class="csi"><button class="bt gold" id="via" type="button">Inizia lo scontro</button><button class="bt" type="button" data-prv>' +
      (busy ? 'Un momento…' : 'Come andrebbe a finire?') +
      '</button>' +
      (salva
        ? '<input data-f="scn" placeholder="Come lo chiami?" maxlength="60" style="font:inherit;font-size:15px;color:var(--ink);background:var(--m-in);border:1px solid;border-radius:8px;padding:9px 11px;flex:1;min-width:160px"><button type="button" class="bt" data-scs>Salva</button>'
        : '<button type="button" class="bt ghost" data-scq>Tieni da parte</button>') +
      '</div>';
    return h + (PR && PR.r ? '' : dif('')) + bil() + esito() + '</div>';
  }
  // ---- portarlo alla difficoltà voluta: cambia quanti sono e quanto sono forti, e si può sempre tornare indietro
  let BAL = null,
    PP = {open: false, dove: 'citta', ora: '', k: 'f2'},
    SIT = null,
    GN = null,
    gia = [];
  try {
    SIT = JSON.parse(localStorage.getItem('eco-sit') || 'null');
  } catch (e) {}
  const dif = c =>
    '<div class="dif"><span>' +
    (c ? 'Portalo a' : 'Bilancialo') +
    '</span>' +
    GRADI.slice(0, 5)
      .map(
        (g, i) =>
          `<button type="button" class="ck d${i}` +
          (g[0] === c ? ' on' : '') +
          `" data-bil="${g[0]}" title="${esc(g[2])}"` +
          (busy ? ' disabled' : '') +
          `>${g[1]}</button>`
      )
      .join('') +
    '</div>';
  const bil = () =>
    BAL
      ? `<div class="bil"><span>${esc(BAL.t)}</span>` +
        (BAL.o ? '<button type="button" class="lnkb" data-bilx>Rimetti com’era</button>' : '') +
        '</div>'
      : '';
  const elenco = () =>
    gruppi()
      .filter(x => x.side === 'np')
      .map(x => {
        const y = nemOf(x.ids[0].slice(3));
        return {
          n: x.n,
          side: 'np',
          q: x.ids.length,
          hp: y.hpM || 0,
          ca: y.ca || 0,
          mod: testo(y.b) ? B.mod(testo(y.b), 'des') : 0,
          b: testo(y.b)
        };
      });
  // togliere in un colpo solo tutto il campo, o un gruppo: finché non si inizia o non si aggiunge altro, si può rimettere com'era
  let TOL = null;
  const tolH = () =>
    TOL ? `<div class="bil"><span>${esc(TOL.t)}</span><button type="button" class="lnkb" data-tolx>Rimetti</button></div>` : '';
  function togli(ids, t) {
    const o = (S() && S().order) || [],
      via = o.filter(e => ids.includes(e.id));
    if (!via.length) return;
    const z = {t, o: via.map(e => [e, nemOf(e.id.slice(3))]), sit: SIT};
    PR = BAL = null;
    salva = false;
    X.setOrder(
      o.filter(e => !ids.includes(e.id)),
      {on: false}
    );
    via.forEach(e => X.dropNem(e.id.slice(3)));
    if (!gruppi().length) setSit(null);
    TOL = z;
    draw();
  }
  function rimetti() {
    const z = TOL;
    TOL = null;
    PR = BAL = null;
    if (!z) return;
    z.o.forEach(([e, v]) => X.quiet(e.id.slice(3), Object.assign({}, v)));
    if (z.sit) setSit(z.sit);
    X.setOrder(((S() && S().order) || []).concat(z.o.map(x => x[0])), {on: false});
    draw();
  }
  // al posto dei nemici in campo ne mette altri, in una volta sola
  function rimpiazza(l) {
    TOL = null;
    const via = ((S() && S().order) || []).filter(e => e.id.startsWith('np:')),
      o = ((S() && S().order) || []).filter(e => !e.id.startsWith('np:'));
    l.forEach(x => {
      for (let i = 0; i < x.q; i++) {
        const id = rid() + i,
          js = x.b ? JSON.stringify(Object.assign({}, x.b, {n: x.n})) : '';
        o.push({id: `np:${id}`, n: x.q > 1 ? `${x.n} ${i + 1}` : x.n, ini: B.d20() + (x.mod || 0), st: x.hp ? 'ok' : ''});
        X.quiet(id, Object.assign({hp: x.hp || 0, hpM: x.hp || 0, ca: x.ca || 0}, js ? {b: js} : {}));
      }
    });
    X.setOrder(o, {on: false});
    via.forEach(e => X.dropNem(e.id.slice(3)));
  }
  const scalati = (G, r) =>
    G.map((g, i) => {
      const b = r.s || !g.b ? B.scala(base(g), r.s) : g.b;
      return {
        n: g.n,
        side: 'np',
        q: r.q[i],
        hp: r.s || !g.hp ? b.pf : g.hp,
        ca: r.s || !g.ca ? b.ca : g.ca,
        mod: B.mod(b, 'des'),
        b: g.b || r.s ? b : null
      };
    });
  const FO = {
    '-2': 'molto più deboli',
    '-1': 'un po’ più deboli',
    1: 'un po’ più forti',
    2: 'più forti',
    3: 'parecchio più forti',
    4: 'molto più forti'
  };
  function bilanciaA(k) {
    if (busy) return;
    const da = (BAL && BAL.o) || elenco();
    if (!da.length) {
      PR = {vuoto: 1};
      draw();
      return;
    }
    busy = true;
    draw();
    const altri = contro().filter(c => c.side === 0);
    B.load()
      .catch(() => {})
      .then(() => bilancia({chi: gruppo(), altri, G: da.map(x => ({n: x.n, q: x.q, hp: x.hp, ca: x.ca, b: x.b})), k}))
      .then(r => {
        busy = false;
        const G = da.map(x => ({n: x.n, q: x.q, hp: x.hp, ca: x.ca, b: x.b})),
          f = scalati(G, r),
          same = !r.s && r.q.every((q, i) => q === da[i].q),
          nome = GRADI.find(g => g[0] === k)[1].toLowerCase();
        const cam = [
          da
            .map((x, i) => (r.q[i] !== x.q ? `${x.n}: da ${x.q} a ${r.q[i]}` : ''))
            .filter(Boolean)
            .join('; '),
          r.s
            ? f.reduce((t, x) => t + x.q, 0) > 1
              ? `tutti ${FO[r.s]}`
              : FO[r.s].replace('deboli', 'debole').replace('forti', 'forte')
            : ''
        ]
          .filter(Boolean)
          .join('; ');
        BAL = {
          o: same && !BAL ? null : da,
          t:
            (r.ok
              ? same
                ? `Era già ${nome} così.`
                : ''
              : 'Con questi nemici più ' +
                (GRADI.findIndex(g => r.i < g[4]) > GRADI.findIndex(g => g[0] === k) ? 'leggero' : 'duro') +
                ' di così non viene. ' +
                (GRADI.findIndex(g => r.i < g[4]) > GRADI.findIndex(g => g[0] === k)
                  ? 'Togline uno dei più forti.'
                  : 'Aggiungi qualcuno di più forte.') +
                (cam ? ' ' : '')) + (cam ? cam[0].toUpperCase() + cam.slice(1) + '.' : '')
        };
        const t = BAL;
        rimpiazza(f);
        BAL = t;
        calcola();
      })
      .catch(e => {
        console.warn('bilancia', e);
        busy = false;
        PR = {err: 1};
        draw();
      });
  }
  // ---- prepararne uno da zero: dove, quando, quanto duro
  const materiali = () => (GN ? Promise.resolve(GN) : import('./generi.js').then(m => (GN = m)));
  function preparaH() {
    if (!PP.open) return '<p class="ppl"><button type="button" class="lnkb" data-ppa>Preparamene uno</button></p>';
    if (!GN) {
      materiali()
        .then(() => draw())
        .catch(() => {});
      return '<p class="note">Un momento…</p>';
    }
    const r = (l, L, f) =>
      `<div class="crow"><span class="lb">${l}</span>` +
      L.map(([k, n]) => '<button type="button" class="ck' + (PP[f] === k ? ' on' : '') + `" data-pp${f[0]}="${k}">${n}</button>`).join('') +
      '</div>';
    return (
      `<div class="ppr"><h4>Preparamene uno</h4>${r('Dove', GN.LUOGHI, 'dove')}${r('Quando', GN.ORE, 'ora')}` +
      dif(PP.k)
        .replace('Portalo a', 'Quanto')
        .replace(/data-bil=/g, 'data-ppk=') +
      '<div class="crow" style="margin-top:13px"><button type="button" class="bt gold" data-ppg' +
      (busy ? ' disabled' : '') +
      '>' +
      (busy ? 'Un momento…' : 'Prepara') +
      '</button><button type="button" class="lnkb" data-ppa>Lascia stare</button></div></div>'
    );
  }
  const sitH = () =>
    SIT && S() && !S().on && gruppi().some(x => x.side === 'np')
      ? `<div class="sit"><b>${esc(SIT.n)}</b><p>${esc(SIT.t)}</p><button type="button" class="lnkb" data-ppg style="margin-right:16px">Un altro</button><button type="button" class="lnkb" data-ppt>Un’altra situazione</button></div>`
      : '';
  // chi parla e ragiona può trattare o tendere trappole; una bestia no
  const situazione = (g, dove) => {
      const l = GN.SITUAZIONI.tutti
        .concat(GN.SITUAZIONI[g || 'gente'], GN.SITUAZIONI[g || 'gente'])
        .map(x => x.split(' @'))
        .filter(x => (!x[1] || x[1].split(' ').includes(dove)) && (!SIT || x[0] !== SIT.t));
      return l[Math.floor(Math.random() * l.length)][0];
    },
    setSit = x => {
      SIT = x;
      try {
        x ? localStorage.setItem('eco-sit', JSON.stringify(x)) : localStorage.removeItem('eco-sit');
      } catch (e) {}
    };
  const sorta = G => {
    const t = G.map(g => B.esatto(g.o).i);
    return t.some(x => /^(umanoid|gigante|immondo)/i.test(x))
      ? 'gente'
      : t.some(x => /^(non morto|costrutto|melma)/i.test(x))
        ? 'morti'
        : 'bestie';
  };
  function preparaUno() {
    if (busy) return;
    busy = true;
    draw();
    const altri = contro().filter(c => c.side === 0),
      q = (SIT && SIT.q) || PP;
    Promise.all([materiali(), B.load()])
      .then(() => prepara({chi: gruppo(), altri, L: liv(), k: q.k, dove: q.dove, ora: q.ora, BANDE: GN.BANDE, gia}))
      .then(x => {
        busy = false;
        if (!x) {
          draw();
          return;
        }
        gia = [x.nome].concat(gia).slice(0, 8);
        BAL = null;
        const dove = GN.LUOGHI.find(l => l[0] === q.dove)[1]
          .toLowerCase()
          .replace('foresta delatar', 'nella Foresta Delatar')
          .replace('rovine e cripte', 'tra rovine e cripte')
          .replace('colline e passi', 'sulle colline');
        setSit({
          n: `${x.nome}, ${dove}` + (q.ora === 'n' ? ', di notte' : q.ora === 'g' ? ', di giorno' : ''),
          t: situazione(sorta(x.G), q.dove),
          g: sorta(x.G),
          q: {k: q.k, dove: q.dove, ora: q.ora}
        });
        PP.open = false;
        rimpiazza(scalati(x.G, x.r));
        calcola();
      })
      .catch(e => {
        console.warn('prepara', e);
        busy = false;
        PR = {err: 1};
        draw();
      });
  }
  // ---- la prova: qualche centinaio di scontri giocati in un attimo
  function gruppo() {
    const L = liv();
    return PG.map((p, i) => {
      const s = X.pg()[p.id] && X.pg()[p.id].sum,
        l = s ? s.L : L,
        V = SCHEDE[p.id] && SCHEDE[p.id][l];
      let v = null;
      try {
        v = s && s.pv ? JSON.parse(s.pv) : null;
      } catch (e) {}
      // il telefono è chiuso da un po': valgono i numeri della sua scheda a quel livello
      if (!s)
        return V
          ? {id: p.id, n: p.short, hp: V[0], hpM: V[0], ca: V[1], pv: V[2]}
          : {id: p.id, n: p.short, hp: 8 + 7 * L, hpM: 8 + 7 * L, ca: 15, pv: medio(L, i % 2), vuoto: 1};
      const hp = oggi ? Math.max(0, s.hp | 0) + (s.thp | 0) : s.hpM;
      if (!v) return {id: p.id, n: p.short, hp, hpM: s.hpM, ca: s.ac, pv: V ? V[2] : medio(s.L, s.ac > 15), vuoto: V ? 0 : 1};
      return {id: p.id, n: p.short, hp, hpM: s.hpM, ca: s.ac, pv: oggi ? v : pieno(v, s)};
    });
  }
  // «al massimo»: gli stessi colpi, con tutte le risorse
  function pieno(v, s) {
    const m = (n, k) => {
        const r = (s.res || []).find(x => x.n === n);
        return r ? r.m : k;
      },
      sl = l => {
        const x = (s.sl || []).find(y => l.test(y.n));
        return x ? x.m : 0;
      },
      o = Object.assign({}, v);
    if (v.adv != null) o.adv = Math.max(v.adv, m('Fiuto del Branco', 0), m('Incanalare Divinità', 0));
    if (v.ap != null) o.ap = 1;
    if (v.sc) o.sc = [v.sc[0], 1];
    if (v.sm)
      o.sm = Array(sl(/2°/))
        .fill('3d8')
        .concat(Array(sl(/1°/)).fill('2d8'));
    if (v.cu) o.cu = [v.cu[0], sl(/1°/)];
    if (v.big && !v.big.r) o.big = Object.assign({}, v.big, {n: sl(/patto/)});
    return o;
  }
  const contro = () =>
    ((S() && S().order) || [])
      .filter(e => !e.id.startsWith('pg:'))
      .map(e => {
        const n = nemOf(e.id.slice(3)),
          b = testo(n.b);
        return {
          id: e.id,
          n: e.n.replace(/\s+\d+$/, ''),
          side: e.id.startsWith('al:') ? 0 : 1,
          hp: n.hpM ? n.hp : b ? b.pf : 0,
          ca: n.ca,
          b
        };
      })
      .filter(c => !(c.hp <= 0 && nemOf(c.id.slice(3)).hpM));
  function calcola() {
    if (busy) return;
    const chi = gruppo(),
      C = contro();
    if (!C.some(c => c.side === 1)) {
      PR = {vuoto: 1};
      draw();
      return;
    }
    busy = true;
    draw();
    B.load()
      .catch(() => {})
      .then(() =>
        setTimeout(() => {
          const t0 = performance.now();
          try {
            const r = prova(chi, C, 500),
              g = {};
            C.filter(c => c.side === 1).forEach(c => {
              g[c.n] = (g[c.n] || 0) + 1;
            });
            const k = Object.keys(g).sort((a, b) => g[b] - g[a])[0],
              x = C.find(c => c.n === k && c.side === 1),
              piu_ = prova(chi, C.concat([Object.assign({}, x)]), 250);
            let meno = null;
            if (C.filter(c => c.side === 1).length > 1) {
              const i = C.indexOf(x);
              meno = prova(chi, C.slice(0, i).concat(C.slice(i + 1)), 250);
            }
            PR = {
              r,
              piu: piu_,
              meno,
              k,
              kk: Object.keys(g).length,
              miss: chi.filter(c => c.vuoto).map(c => c.n),
              senza: C.filter(c => !c.b).map(c => c.n),
              oggi,
              on: !!(S() && S().on),
              ms: Math.round(performance.now() - t0)
            };
          } catch (e) {
            console.warn('prova', e);
            PR = {err: 1};
          }
          busy = false;
          draw();
        }, 30)
      );
  }
  const volte = v => (v >= 99 ? 'praticamente sempre' : v >= 1 ? `${v} volte su 100` : 'quasi mai'),
    nome = id => short(id);
  function esito() {
    if (!PR) return '';
    if (PR.vuoto) return '<p class="note">Metti in campo almeno un nemico.</p>';
    if (PR.err) return '<p class="note bad">La prova non è riuscita: riprova.</p>';
    const r = PR.r,
      [c, g, dd] = giudizio(r),
      gx = x => {
        const j = giudizio(x);
        return `${j[1].toLowerCase()} (${x.win}%)`;
      },
      chi = r.chi.filter(x => x[1] >= 8).slice(0, 2);
    return (
      `<div class="prs ${c}"><h4>${g}<small>il gruppo vince ${volte(r.win)}</small></h4><p class="prd">${dd}</p><div class="prb"><i style="width:${Math.max(2, r.win)}%"></i></div><p>Dura circa ` +
      (n => n + (n === 1 ? ' round' : ' round'))(Math.max(1, Math.round(r.round))) +
      ' e alla fine ' +
      (r.pf >= 95 ? 'il gruppo è quasi intero' : r.pf < 3 ? 'non resta in piedi nessuno' : `al gruppo resta il ${r.pf}% dei punti ferita`) +
      '. ' +
      (r.giu < 8
        ? 'Difficilmente qualcuno finisce a terra.'
        : `Qualcuno finisce a terra ${r.giu} volte su 100` +
          (chi.length ? ', più spesso ' + chi.map(x => `${esc(nome(x[0]))} (${x[1]})`).join(' e ') : '') +
          '.') +
      (r.morti >= 3 && r.win >= 50 ? ` Muore qualcuno ${r.morti} volte su 100.` : '') +
      '</p>' +
      '<div class="vr"><span>Con ' +
      (PR.kk > 1 ? `un altro ${esc(PR.k)}` : 'uno in più') +
      `: <b>${gx(PR.piu)}</b></span>` +
      (PR.meno ? `<span>Con uno in meno: <b>${gx(PR.meno)}</b></span>` : '') +
      '</div>' +
      '<div class="crow" style="margin-top:10px"><button type="button" class="ck' +
      (oggi ? '' : ' on') +
      '" data-prm="0">Gruppo riposato</button><button type="button" class="ck' +
      (oggi ? ' on' : '') +
      '" data-prm="1">Come stanno adesso</button><button type="button" class="lnkb" data-prx style="margin-left:auto">Chiudi</button></div>' +
      (PR.on ? '' : dif(c)) +
      `<p class="note">${r.n} scontri giocati in un attimo, con i numeri delle schede. È una stima: non sa del terreno, delle idee e delle trappole.` +
      (PR.miss.length
        ? ` Per ${esc(PR.miss.join(', '))} ho usato un personaggio medio: la scheda non ha ancora mandato i suoi attacchi.`
        : '') +
      (PR.senza.length
        ? ' ' + esc([...new Set(PR.senza)].join(', ')) + ': senza attacchi, ho usato quelli tipici per i suoi punti ferita.'
        : '') +
      '</p></div>'
    );
  }
  // ---- gli scontri pronti
  function pronti() {
    const l = Object.entries(SCO).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
    if (!l.length) return '';
    return (
      '<div class="prt"><h4>Pronti da giocare</h4>' +
      l
        .map(([id, s]) => {
          let g = [];
          try {
            g = JSON.parse(s.l);
          } catch (e) {}
          return (
            `<div class="pro"><div><b>${esc(s.n)}</b><small>` +
            esc(g.map(x => (x.q > 1 ? `${x.q} ` : '') + x.n).join(', ')) +
            `</small></div><button type="button" class="bt" data-scl="${esc(id)}">Metti in campo</button><button type="button" class="blx bt ghost" data-scx="${esc(id)}" style="padding:8px 11px">Elimina</button></div>`
          );
        })
        .join('') +
      '</div>'
    );
  }
  function salvaS() {
    const n =
        gF('scn') ||
        gruppi()
          .map(x => x.n)
          .join(' e '),
      l = gruppi().map(x => {
        const y = nemOf(x.ids[0].slice(3)),
          b = testo(y.b);
        return {n: x.n, side: x.side, q: x.ids.length, hp: y.hpM || 0, ca: y.ca || 0, mod: b ? B.mod(b, 'des') : 0, b: y.b || ''};
      });
    SCO = Object.assign({}, SCO, {[rid()]: {n: n.slice(0, 60), at: Date.now(), l: JSON.stringify(l)}});
    salva = false;
    keepS();
    draw();
  }

  // ---- la scheda di un nemico in campo
  const conds = e => {
    const l = (e.cd || []).map(x => x.c);
    if (e.id.startsWith('pg:')) {
      const s = X.pg()[e.id.slice(3)];
      if (s && s.sum)
        (s.sum.cond || []).forEach(c => {
          if (l.indexOf(c) < 0) l.push(c);
        });
    }
    return l;
  };
  // vantaggi e svantaggi che si sanno già: quelli delle condizioni segnate
  // con il campo di battaglia si sa anche quanto sono lontani, chi è coperto e chi ha un nemico addosso
  const CA = () => (window.__campo && window.__campo.on() ? window.__campo : null),
    mt = c => `${(c * 1.5).toLocaleString('it-IT')} m`,
    distDi = (e, t) => {
      const c = CA();
      return c ? c.dist(e.id, t.id) : null;
    },
    gittata = a => {
      const m = /(\d+(?:[.,]\d+)?)(?:\s*\/\s*(\d+))?\s*m\b/.exec(a.p || '');
      return m ? [parseFloat(m[1].replace(',', '.')), m[2] ? +m[2] : parseFloat(m[1].replace(',', '.'))] : null;
    };
  function lontano(e, t, a) {
    const d = distDi(e, t),
      g = gittata(a);
    return d != null && g && max1(d) * 1.5 > g[1] + 0.01;
  }
  const max1 = d => Math.max(1, d);
  const copre = (e, t, a) => {
    const c = CA();
    if (!c || (a && a.k !== 2 && distDi(e, t) <= 1)) return 0;
    const k = c.cop(e.id, t.id);
    return k === 1 ? 2 : k >= 2 ? 5 : 0;
  };
  function perche(e, t, a) {
    let u = 0,
      g = 0;
    const w = [],
      D_ = distDi(e, t),
      lon = D_ == null ? a.k === 2 : D_ > 1;
    if (a.k === 2 && CA()) {
      const x = CA().ingaggiato(e.id),
        gi_ = gittata(a);
      if (x) {
        g = 1;
        w.push(`${e.n} ha ${x} addosso`);
      }
      if (gi_ && D_ != null && D_ * 1.5 > gi_[0] + 0.01 && D_ * 1.5 <= gi_[1] + 0.01) {
        g = 1;
        w.push('tiro lungo');
      }
    }
    conds(e).forEach(c => {
      if (PEGGIO[c]) {
        g = 1;
        w.push(`${e.n} è ${c.toLowerCase()}`);
      }
      if (c === 'Invisibile') {
        u = 1;
        w.push(`${e.n} è invisibile`);
      }
    });
    conds(t).forEach(c => {
      if (PALE[c]) {
        u = 1;
        w.push(`${t.n} è ${c.toLowerCase()}`);
      }
      if (c === 'Prono') {
        if (lon) g = 1;
        else u = 1;
        w.push(`${t.n} è prono`);
      }
      if (c === 'Invisibile') {
        g = 1;
        w.push(`${t.n} è invisibile`);
      }
    });
    const crit = !lon && conds(t).some(c => c === 'Paralizzato' || c === 'Privo di sensi');
    return {m: u && g ? 0 : u ? 1 : g ? -1 : 0, w: w.join(', '), crit};
  }
  const caDi = t => {
    if (t.id.startsWith('pg:')) {
      const s = X.pg()[t.id.slice(3)];
      return s && s.sum ? s.sum.ac : 0;
    }
    const n = nemOf(t.id.slice(3)),
      b = testo(n.b);
    return n.ca || (b ? b.ca : 0);
  };
  const bersagli = e =>
    (S().order || []).filter(
      t =>
        t.id !== e.id &&
        (t.id.startsWith('pg:') || e.id.slice(0, 2) !== t.id.slice(0, 2)) &&
        !(e.id.startsWith('al:') && t.id.startsWith('pg:')) &&
        !(!t.id.startsWith('pg:') && nemOf(t.id.slice(3)).hpM && nemOf(t.id.slice(3)).hp <= 0)
    );
  function mira(e) {
    const l = bersagli(e),
      ok = [...tg].filter(i => l.some(t => t.id === i));
    if (CA()) l.sort((a, b) => (distDi(e, a) ?? 99) - (distDi(e, b) ?? 99));
    if (!ok.length && l.length) {
      const v = l.filter(t => {
        const s = t.id.startsWith('pg:') && X.pg()[t.id.slice(3)];
        return !(s && s.sum && s.sum.hp <= 0);
      });
      ok.push((v[0] || l[0]).id);
    }
    tg = new Set(piu ? ok : ok.slice(0, 1));
    return l;
  }
  const quanto = (e, t) => {
    const d = distDi(e, t);
    return d == null ? '' : ` <small class="qm">${mt(max1(d))}</small>`;
  };
  function sheet(e) {
    const id = e.id.slice(3),
      n = nemOf(id),
      b = testo(n.b),
      al = e.id.startsWith('al:');
    if (open !== e.id) return '';
    let h = '<div class="nsc' + (al ? ' al' : '') + '">';
    if (!b)
      h +=
        '<p class="nst" style="margin:0">Non ha attacchi. ' +
        (n.hpM
          ? `Posso dargli quelli tipici di un mostro da ${n.hpM} punti ferita, poi li ritocchi.`
          : 'Dagli i numeri di una comparsa e poi ritoccali.') +
        `</p><div class="nft"><button type="button" class="bt" data-nda="${esc(e.id)}">Dagli degli attacchi</button>`;
    else {
      const l = mira(e),
        t1 = [...tg].map(EL).find(Boolean);
      const inf = [
        b.v && `velocità ${b.v}`,
        b.se,
        b.res && `resiste a ${b.res}`,
        b.imm && `immune a ${b.imm}`,
        b.vul && `vulnerabile a ${b.vul}`,
        b.cim && `mai ${b.cim}`
      ]
        .filter(Boolean)
        .join(' · ');
      if (b.tat) h += `<p class="ntt">${esc(b.tat)}</p>`;
      h +=
        `<div class="nst"><b>${esc(b.i || '')}` +
        (b.gs != null ? ` · GS ${B.gsTxt(b.gs)}` : '') +
        '</b>' +
        (inf ? `<br>${esc(inf)}` : '') +
        '</div>';
      if (ned === e.id)
        h += `${editor(b, 'ne')}<div class="nft"><button type="button" class="bt gold" data-nok="${esc(e.id)}">Fatto</button><button type="button" class="lnkb" data-ned="">Annulla</button></div>`;
      else {
        h +=
          '<div class="crow"><span class="lb">Su</span>' +
          (l.length
            ? l
                .map(
                  t =>
                    '<button type="button" class="ck' +
                    (tg.has(t.id) ? ' on' : '') +
                    `" data-ntg="${esc(t.id)}">${esc(t.n)}${quanto(e, t)}</button>`
                )
                .join('') +
              (l.length > 1
                ? '<button type="button" class="ck' + (piu ? ' on' : '') + '" data-npi title="Scegline più di uno">Più di uno</button>'
                : '')
            : '<span class="note">Nessuno da colpire.</span>') +
          '</div>';
        h +=
          '<div class="crow"><span class="lb">Tiro</span>' +
          [
            ['auto', 'Automatico'],
            ['0', 'Normale'],
            ['1', 'Vantaggio'],
            ['-1', 'Svantaggio']
          ]
            .map(
              ([k, t]) =>
                '<button type="button" class="ck' +
                (modo === k ? ' on' : '') +
                `" data-nmo="${k}"` +
                (k === 'auto' ? ' title="Vantaggio e svantaggio dalle condizioni segnate"' : '') +
                `>${t}</button>`
            )
            .join('') +
          '<input type="number" min="1" max="20" data-f="nd20" placeholder="d20 vero" title="Tiri un dado vero? Scrivi qui il risultato, poi premi l’attacco" aria-label="Risultato di un d20 vero"></div>';
        if (b.mu && !b.rit) h += `<p class="nmu">${esc(b.mu)}</p>`;
        else if (B.turno(b).reduce((t, x) => t + x[1], 0) > 1)
          h += '<p class="nmu">' + B.turno(b).reduce((t, x) => t + x[1], 0) + ' attacchi per turno.</p>';
        h +=
          '<div class="nat">' +
          b.az
            .map((a, i) => {
              const mx = perG(a.u),
                fatti = +((n.sp && n.sp[i]) || 0),
                us = fatti >= mx;
              return (
                '<button type="button" class="na' +
                (us ? ' usd' : '') +
                `" data-nat="${esc(e.id)}|${i}">` +
                gi(a.k === 's' ? (a.dc ? 'magie' : 'altro') : 'attacco') +
                `<b>${esc(a.n)}` +
                (a.u
                  ? '<em>' + esc(us ? (/ricarica/.test(a.u) ? 'da ricaricare' : 'usato') : fatti ? `${mx - fatti} di ${mx}` : a.u) + '</em>'
                  : '') +
                (t1 && a.k !== 's' && lontano(e, t1, a) ? '<em class="nlo">non ci arriva</em>' : '') +
                '</b><small>' +
                (a.k === 's'
                  ? a.dc
                    ? `TS ${ABN[a.dc[0]]} CD ${a.dc[1]}` + (a.d ? ` · ${esc(dadi(a.d))}` : '')
                    : 'si legge, senza tiri'
                  : `${sg(a.b)} · ${esc(dadi(a.d))}` + (a.p ? ` · ${esc(a.p.replace('portata ', ''))}` : '')) +
                '</small></button>'
              );
            })
            .join('') +
          '</div>';
        h += magieH(e, n, b) + aggH(e) + capoH(e, n, b) + risultati(e);
        h +=
          '<div class="nsv"><span class="lb">Tiri salvezza</span>' +
          AB6.map(
            k =>
              `<button type="button" data-nts="${esc(e.id)}|${k}" title="Tira il tiro salvezza su ${ABN[k]}">${SIG[k]}<b>${sg(B.svB(b, k))}</b></button>`
          ).join('') +
          (b.ab ? `<span class="lb" style="flex-basis:100%;margin-top:3px">${esc(b.ab)}</span>` : '') +
          '</div>';
        const T = [].concat(
          (b.tr || []).filter(x => !/^Incantesimi|^Resistenza leggendaria/i.test(x[0])).map(x => ['', x]),
          (b.re || []).map(x => ['Reazione: ', x]),
          (b.le || []).map(x => ['Azione leggendaria: ', x]),
          (b.ta || []).map(x => ['Azione di tana: ', x])
        );
        if (T.length)
          h +=
            '<details' +
            (DET[e.id] ? ' open' : '') +
            ` data-det="${esc(e.id)}"><summary>` +
            (b.le || b.ta ? 'Tratti e azioni, per esteso' : b.re ? 'Tratti e reazioni' : 'Tratti') +
            '</summary>' +
            (b.rit ? '<p>Li hai ritoccati: per bonus, CD e danni valgono i numeri dei tasti.</p>' : '') +
            T.map(([p, x]) => `<p><b>${p}${esc(x[0])}.</b> ${esc(x[1] || '')}</p>`).join('') +
            '</details>';
        h +=
          `<div class="nft"><button type="button" class="lnkb" data-ned="${esc(e.id)}">Ritocca gli attacchi</button><button type="button" class="lnkb" data-nsb="${esc(e.id)}">` +
          (SAV[e.id] ? '✓ Nel bestiario' : 'Tienilo nel bestiario') +
          '</button>';
      }
    }
    if (!(b && ned === e.id))
      h +=
        `<button type="button" class="lnkb" data-sw="${esc(e.id)}">` + (al ? 'Passa con i nemici' : 'Passa col gruppo') + '</button></div>';
    return `${h}</div>`;
  }
  const DET = {},
    SAV = {},
    perG = u => {
      const m = /(\d)\/giorno/.exec(u || '');
      return m ? +m[1] : 1;
    };
  // ---- i capi: azioni leggendarie (nei turni degli altri), resistenze leggendarie, azioni di tana (a iniziativa 20)
  const FERMO = /^(Incapacitato|Paralizzato|Pietrificato|Stordito|Privo di sensi)$/,
    pz = (l, m) =>
      `<span class="pzi" aria-label="${l} su ${m}">` +
      [...Array(m).keys()].map(i => '<i' + (i < l ? ' class="f"' : '') + '></i>').join('') +
      '</span>',
    leg = (n, b) => Math.max(0, MS.quante(b) - ((n.sp && n.sp.le) || 0));
  // la tana agisce una volta a round, quando il conto dell'iniziativa arriva a 20
  const tanaOra = (n, b) => {
    const s = S(),
      c = s && s.on && s.order[s.turn];
    return !!(
      b.ta &&
      b.ta.length &&
      n.tna !== 0 &&
      c &&
      (c.ini == null || c.ini <= 20 || s.turn === s.order.length - 1) &&
      !(n.sp && n.sp.ta === (s.round || 1))
    );
  };
  const mossaB = (e, q, m, i, no) =>
    '<button type="button" class="na' +
    (no ? ' usd' : '') +
    '"' +
    (no && q === 'le' ? ' disabled' : '') +
    ` data-nms="${esc(e.id)}|${q}|${i}">` +
    gi(m.az >= 0 ? 'attacco' : m.dc ? 'magie' : 'altro') +
    `<b>${esc(m.n)}` +
    (m.c > 1 ? `<em>costa ${m.c}</em>` : '') +
    '</b><small>' +
    (m.dc
      ? `TS ${ABN[m.dc[0]]} CD ${m.dc[1]}` + (m.d.length ? ` · ${esc(dadi(m.d))}` : '')
      : m.az >= 0
        ? 'come ' + esc(testo(nemOf(e.id.slice(3)).b).az[m.az].n.toLowerCase())
        : m.d.length
          ? esc(dadi(m.d))
          : 'si legge, senza tiri') +
    '</small></button>';
  const suH = e => {
    const l = mira(e);
    return (
      '<div class="crow" style="margin-top:9px"><span class="lb" style="min-width:26px">Su</span>' +
      l
        .map(
          t =>
            '<button type="button" class="ck' +
            (tg.has(t.id) ? ' on' : '') +
            `" data-ntg="${esc(t.id)}">${esc(t.n)}${quanto(e, t)}</button>`
        )
        .join('') +
      (l.length > 1 ? '<button type="button" class="ck' + (piu ? ' on' : '') + '" data-npi>Più di uno</button>' : '') +
      '</div>'
    );
  };
  function capoH(e, n, b) {
    let h = '';
    const R_ = MS.resist(b),
      ur = (n.sp && n.sp.rl) || 0,
      L = MS.quante(b);
    if (L)
      h +=
        `<div class="nle"><h5>Azioni leggendarie ${pz(leg(n, b), L)}` +
        (leg(n, b) < L ? `<button type="button" class="lnkb" data-nlr="${esc(e.id)}">Rimettile</button>` : '') +
        '</h5><div class="nat">' +
        MS.mosse(b, 'le')
          .map((m, i) => mossaB(e, 'le', m, i, m.c > leg(n, b)))
          .join('') +
        '</div></div>';
    if (R_)
      h +=
        `<div class="nle"><h5>Resistenze leggendarie ${pz(Math.max(0, R_ - ur), R_)}` +
        (ur < R_ ? `<button type="button" class="lnkb" data-nrl="${esc(e.id)}">Ne usa una: il tiro riesce</button>` : '') +
        '</h5></div>';
    if (b.ta && b.ta.length)
      h +=
        `<div class="nle"><h5>Azioni di tana<button type="button" class="lnkb" data-ntn="${esc(e.id)}">` +
        (n.tna === 0 ? 'Non è nella sua tana' : 'È nella sua tana') +
        '</button></h5>' +
        (n.tna === 0
          ? ''
          : '<div class="nat">' +
            MS.mosse(b, 'ta')
              .map((m, i) => mossaB(e, 'ta', m, i, n.sp && n.sp.tl === i))
              .join('') +
            '</div>') +
        '</div>';
    return h;
  }
  // in cima allo scontro, quando tocca a qualcun altro: così non ci si dimentica
  function capi() {
    const s = S();
    if (!s || !s.on) return '';
    const c = s.order[s.turn];
    return (s.order || [])
      .filter(e => !e.id.startsWith('pg:'))
      .map(e => {
        const n = nemOf(e.id.slice(3)),
          b = testo(n.b);
        if (!b || (!b.le && !b.ta) || (n.hpM && n.hp <= 0)) return '';
        const ap = open === e.id;
        const ta = tanaOra(n, b),
          l = !ap && b.le && c && c.id !== e.id && !conds(e).some(x => FERMO.test(x)) ? leg(n, b) : 0;
        if (!ta && !l && (ap || !res.some(r => r.e === e.id))) return '';
        return (
          '<div class="cap">' +
          (ta
            ? `<div class="cph2"><b>Azione di tana</b><span>${esc(e.n)}, a iniziativa 20: una sola</span><button type="button" class="lnkb" data-nts2="${esc(e.id)}">Salta</button></div><div class="nat">` +
              MS.mosse(b, 'ta')
                .map((m, i) => mossaB(e, 'ta', m, i, n.sp && n.sp.tl === i))
                .join('') +
              '</div>'
            : '') +
          (l
            ? '<div class="cph2"' +
              (ta ? ' style="margin-top:12px"' : '') +
              `><b>${esc(e.n)}</b><span>alla fine del turno di ${esc(c.n)} può agire</span>${pz(l, MS.quante(b))}</div><div class="nat">` +
              MS.mosse(b, 'le')
                .map((m, i) => mossaB(e, 'le', m, i, m.c > l))
                .join('') +
              '</div>'
            : '') +
          suH(e) +
          (ap ? '' : risultati(e)) +
          '</div>'
        );
      })
      .join('');
  }
  function mossa(id, q, i) {
    const e = EL(id);
    if (!e) return;
    const k = id.slice(3),
      n = nemOf(k),
      b = testo(n.b),
      m = b && MS.mosse(b, q)[i];
    if (!m) return;
    if (q === 'le' && m.c > leg(n, b)) return;
    mira(e);
    const T = [...tg].map(EL).filter(Boolean);
    X.saveNem(
      k,
      Object.assign({}, n, {
        sp: Object.assign({}, n.sp || {}, q === 'le' ? {le: ((n.sp && n.sp.le) || 0) + m.c} : {ta: S().round || 1, tl: i})
      })
    );
    res = res.filter(r => r.e === id && !r.fatto && (r.h || r.rq)).slice(-3);
    X.log(`${e.n} · ` + (q === 'le' ? 'azione leggendaria' : 'azione di tana') + `: ${m.n}`);
    if (m.az >= 0) colpo(e, Object.assign({}, b.az[m.az], {n: m.n}), T);
    else if (m.dc) chiediTS(e, m.n, m.dc, m.d, T, m.t);
    else if (m.d.length)
      T.forEach((t, j) => res.push(Object.assign({id: rid() + j, e: id, to: t.n, ti: t.id, n: m.n, h: 1, au: 1, t: m.t}, danni({d: m.d}))));
    else res.push({id: rid(), e: id, n: m.n, solo: 1, t: m.t || 'Fatto.'});
    draw();
  }
  // ---- dare un incantesimo a un nemico in campo, anche a uno che non ne ha
  const aggS = () =>
    !agq || !MG.ready()
      ? ''
      : MG.cerca(agq)
          .slice(0, 8)
          .map(
            s =>
              `<button type="button" class="ck" data-nmi="${esc(s.n)}">${esc(s.n.replace(/'/g, '’'))} <small style="color:var(--muted)">` +
              (s.l ? `${s.l}°` : 'trucchetto') +
              '</small></button>'
          )
          .join('') || '<span class="note">Nessun incantesimo con questo nome.</span>';
  const aggH = e =>
    agg !== e.id
      ? `<p class="nag" style="margin:10px 0 0"><button type="button" class="lnkb" data-nma="${esc(e.id)}">Dagli un incantesimo</button></p>`
      : `<div class="nag"><div class="crow"><input class="grow" data-f="nmq" autocomplete="off" placeholder="Nome dell’incantesimo" aria-label="Nome dell’incantesimo" value="${esc(agq)}">` +
        [
          ['1', 'Una volta'],
          ['3', 'Tre volte'],
          ['v', 'A volontà']
        ]
          .map(([k, t]) => '<button type="button" class="ck' + (come === k ? ' on' : '') + `" data-nmk="${k}">${t}</button>`)
          .join('') +
        `<button type="button" class="lnkb" data-nma="">Chiudi</button></div><div class="crow" id="nmqr">${aggS()}</div></div>`;
  function dagli(nome) {
    const e = EL(agg),
      s = MG.trova(nome);
    if (!e || !s) return;
    const k = e.id.slice(3),
      n = nemOf(k),
      b = testo(n.b);
    if (!b) return;
    const c = MS.cdTipica(b.gs == null ? 1 : b.gs),
      v = MS.metti(b, MS.conMagia(MS.incantesimi(b) || {cd: c.cd, at: c.at, g: []}, s, come));
    X.saveNem(k, Object.assign({}, n, {b: JSON.stringify(v)}));
    const M = magie(v),
      j = M.g.findIndex(g => g.l.some(x => MG.trova(x) === s));
    agg = agq = '';
    sF('nmq', '');
    mgo = {e: e.id, j, n: M.g[j].l.find(x => MG.trova(x) === s), lv: M.g[j].lv || s.l};
    delete SAV[e.id];
    draw();
  }
  // ---- gli incantesimi di un mostro: ogni nome si apre, si legge e si lancia con i suoi numeri; gli slot spesi restano segnati
  const magie = B.magie;
  let mgo = null,
    mgl = false,
    agg = '',
    agq = '',
    come = '1';
  const usati = (n, g, nome) => (g.lv != null ? +((n.sp && n.sp[g.k]) || 0) : g.max ? +((n.sp && n.sp[g.k + nome]) || 0) : 0);
  function dadiDi(s, M, lv) {
    const i = s.l ? Math.max(0, (lv || s.l) - s.l) : M.gr,
      q = l => String(l[Math.min(i, l.length - 1)]).replace('+MOD', M.mod ? sg(M.mod).replace('−', '-') : '');
    return {dm: (s.dm || []).map(d => [q(d[1]), d[0]]), cu: s.cu ? q(s.cu) : ''};
  }
  function magieH(e, n, b) {
    const M = magie(b);
    if (!M) return '';
    if (!MG.ready() && !mgl) {
      mgl = true;
      MG.load()
        .then(() => draw())
        .catch(() => {
          mgl = false;
        });
    }
    let h = `<div class="nmg"><h5>Incantesimi<small>CD ${M.cd} · ${sg(M.at)} per colpire</small></h5>`;
    M.g.forEach((g, j) => {
      const u = g.lv != null ? usati(n, g) : 0,
        fin = g.lv != null && g.max && u >= g.max;
      h +=
        '<div class="nmr' +
        (fin ? ' fin' : '') +
        `"><span>${esc(g.n)}` +
        (g.lv != null && g.max ? ` · ${g.max - u} di ${g.max}` : '') +
        '</span>' +
        g.l
          .map(x => {
            const s = MG.trova(x),
              us = g.lv == null && g.max && usati(n, g, x);
            return s
              ? '<button type="button" class="' +
                  (mgo && mgo.e === e.id && mgo.n === x && mgo.j === j ? 'on' : '') +
                  '"' +
                  (us >= g.max && us ? ' style="opacity:.5"' : '') +
                  ` data-nmg="${esc(`${e.id}|${j}|${x}`)}">${esc(x)}` +
                  (us ? ` (${us}/${g.max})` : '') +
                  '</button>'
              : `<em style="font-style:normal">${esc(x)}</em>`;
          })
          .join('') +
        '</div>';
    });
    const s = mgo && mgo.e === e.id && MG.trova(mgo.n);
    if (s) {
      const g = M.g[mgo.j],
        su =
          s.l && g.lv != null && ((s.dm && s.dm[0][1].length > 1) || (s.cu && s.cu.length > 1))
            ? M.g.filter(x => x.lv >= s.l && (usati(n, x) < x.max || x.lv === mgo.lv)).map(x => x.lv)
            : [],
        d = dadiDi(s, M, mgo.lv),
        dt = dadi(d.dm);
      h +=
        MG.carta(s, {stretta: 1}) +
        '<div class="nmc">' +
        (su.length > 1
          ? su
              .map(l => '<button type="button" class="ck' + (l === mgo.lv ? ' on' : '') + `" data-nml="${l}">slot di ${l}°</button>`)
              .join('')
          : '') +
        `<button type="button" class="bt gold" data-nmc="${esc(e.id)}">` +
        (s.at
          ? `Attacca: ${sg(M.at)}` + (dt ? ` · ${esc(dt)}` : '')
          : s.ts
            ? `Chiedi il tiro salvezza: ${ABN[s.ts[0]]} CD ${M.cd}` + (dt ? ` · ${esc(dt)}` : '')
            : dt
              ? `Colpisce: ${esc(dt)}`
              : d.cu
                ? `Tira la cura: ${esc(d.cu.replace('-', '−'))}`
                : 'L’ha lanciato') +
        '</button>' +
        (mgo.done && (s.at || s.ts || dt) ? '<span class="note">Slot già segnato: puoi ripetere il tiro.</span>' : '') +
        '<button type="button" class="lnkb" data-nmx>Chiudi</button></div>';
    }
    return `${h}</div>`;
  }
  function lancia(id) {
    const e = EL(id);
    if (!e || !mgo) return;
    const k = id.slice(3),
      n = nemOf(k),
      b = testo(n.b),
      M = b && magie(b),
      s = M && MG.trova(mgo.n);
    if (!s) return;
    if (s.ts && conArea(e, s.n.replace(/'/g, '’'), s.x || '', () => lancia(id))) return;
    const g = M.g[mgo.j],
      d = dadiDi(s, M, mgo.lv);
    mira(e);
    const T = [...tg].map(EL).filter(Boolean),
      nm = s.n.replace(/'/g, '’');
    if (!mgo.done) {
      const gu = g.lv != null ? M.g.find(x => x.lv === mgo.lv) || g : g,
        kk = g.lv != null ? gu.k : g.k + mgo.n;
      if (gu.max) X.saveNem(k, Object.assign({}, n, {sp: Object.assign({}, n.sp || {}, {[kk]: +((n.sp && n.sp[kk]) || 0) + 1})}));
      mgo.done = 1;
      X.log(`${e.n} lancia ${nm.toLowerCase()}`);
    }
    res = res.filter(r => r.e === id && !r.fatto && (r.h || r.rq)).slice(-3);
    if (s.at) colpo(e, {n: nm, k: s.at, b: M.at, d: d.dm}, T);
    else if (s.ts) chiediTS(e, nm, [s.ts[0], M.cd, s.ts[1]], d.dm, T, '');
    else if (d.dm.length)
      T.forEach((t, j) => res.push(Object.assign({id: rid() + j, e: id, to: t.n, ti: t.id, n: nm, h: 1, au: 1, t: ''}, danni({d: d.dm}))));
    else if (d.cu)
      res.push({
        id: rid(),
        e: id,
        n: nm,
        solo: 1,
        t: `${B.tira(d.cu)} punti ferita recuperati (${d.cu.replace('-', '−')}): segnali a chi vuoi con «Cura».`
      });
    draw();
  }
  function risultati(e) {
    const l = res.filter(r => r.e === e.id).slice(-6);
    if (!l.length) return '';
    return (
      '<div class="nre">' +
      l
        .map(r => {
          if (r.rq) {
            const q = X.reqs().find(x => x.id === r.rq);
            return (
              `<div class="nr si"><div class="t"><b>${esc(r.n)}</b> · chiesto il tiro salvezza` +
              (r.g ? ` · <b>${r.g}</b> danni a chi fallisce` : '') +
              '</div>' +
              (q ? X.reqHTML(q, 1) : '') +
              (r.t ? `<div class="x">${esc(r.t)}</div>` : '') +
              '</div>'
            );
          }
          if (r.solo) return `<div class="nr"><div class="t"><b>${esc(r.n)}</b></div><div class="x">${esc(r.t || '')}</div></div>`;
          return (
            '<div class="nr ' +
            (r.h === 2 ? 'cr' : r.h ? 'si' : 'no') +
            `"><div class="t"><b>${esc(r.n)}</b> su <b>${esc(r.to)}</b>: ` +
            (r.au
              ? 'va a segno, senza tiro</div>'
              : `${r.tot} ` +
                (r.ca ? `contro CA ${r.ca}, ` : '') +
                '<b>' +
                (r.h === 2 ? 'critico' : r.h ? 'colpito' : 'mancato') +
                `</b> <small>d20 ${r.d}` +
                (r.d2 ? ` e ${r.d2}` : '') +
                ` ${sg(r.b)}` +
                (r.w ? ` · ${esc(r.w)}` : '') +
                '</small></div>') +
            (r.fatto
              ? `<div class="x">${esc(r.fatto)}</div>`
              : r.h
                ? `<div class="do"><input type="number" min="0" max="999" data-f="ndm:${r.id}" value="${r.g}" aria-label="Danni"><button type="button" class="bt gold" data-nap="${r.id}">Applica</button><button type="button" class="bt" data-nap2="${r.id}">Metà</button><button type="button" class="bt ghost" data-nno="${r.id}">Niente</button><small style="color:var(--muted)">${esc(r.det)}</small></div>`
                : `<div class="do"><button type="button" class="bt ghost" data-nsi="${r.id}">Colpisce lo stesso</button></div>`) +
            (r.h && r.t ? `<div class="x">${esc(r.t)}</div>` : '') +
            (r.h && r.dc && !r.ts
              ? `<div class="do"><button type="button" class="bt" data-ntt="${r.id}">Tiro salvezza su ${ABN[r.dc[0]]}, CD ${r.dc[1]}` +
                (r.dd ? ` · ${esc(dadi(r.dd))}` : '') +
                '</button></div>'
              : '') +
            '</div>'
          );
        })
        .join('') +
      '</div>'
    );
  }
  const EL = id => ((S() && S().order) || []).find(x => x.id === id);
  // un attacco che copre un'area, quando c'è il campo: prima si posa l'area, poi chi c'è dentro tira il tiro salvezza
  let inArea = false;
  function conArea(e, n, t, poi) {
    const c = CA(),
      z = !inArea && c && areaDa(t);
    if (!z) return false;
    return c.area(e.id, Object.assign(z, {nome: n, tinta: tintaDa(`${n} ${t}`)}), ids => {
      const l = bersagli(e)
        .filter(x => ids.includes(x.id))
        .map(x => x.id);
      if (!l.length) {
        X.log(`${e.n} · ${n}: dentro non c’è nessuno`);
        draw();
        return;
      }
      tg = new Set(l);
      piu = l.length > 1;
      inArea = true;
      try {
        poi();
      } finally {
        inArea = false;
      }
    });
  }
  function attacca(id, i) {
    const e = EL(id);
    if (!e) return;
    const n = nemOf(id.slice(3)),
      b = testo(n.b),
      a = b && b.az[i];
    if (!a) return;
    if (a.k === 's' && a.dc && conArea(e, a.n, a.t || '', () => attacca(id, i))) return;
    mira(e);
    const T = [...tg].map(EL).filter(Boolean);
    if (a.u)
      X.saveNem(
        id.slice(3),
        Object.assign({}, n, {sp: Object.assign({}, n.sp || {}, {[i]: Math.min(perG(a.u), +((n.sp && n.sp[i]) || 0) + 1)})})
      );
    res = res.filter(r => r.e === id && !r.fatto && (r.h || r.rq)).slice(-3);
    if (a.k === 's') {
      if (!a.dc) {
        res.push({id: rid(), e: id, n: a.n, solo: 1, t: a.t || ''});
        draw();
        return;
      }
      chiediTS(e, a.n, a.dc, a.d, T, a.t);
      draw();
      return;
    }
    colpo(e, a, T);
    draw();
  }
  function colpo(e, a, T) {
    const id = e.id;
    const vero = parseInt(gF('nd20'), 10);
    sF('nd20', '');
    T.forEach((t, j) => {
      const p = perche(e, t, a),
        m = modo === 'auto' ? p.m : +modo;
      let d = j === 0 && vero >= 1 && vero <= 20 ? vero : B.d20(),
        d2 = 0,
        x = d;
      if (m && !(j === 0 && vero)) {
        d2 = B.d20();
        x = m > 0 ? Math.max(d, d2) : Math.min(d, d2);
      }
      const cv = copre(e, t, a),
        ca = caDi(t) && caDi(t) + cv,
        tot = x + a.b;
      const cvt = cv ? t.n + (cv > 2 ? ' è coperto per tre quarti: +5 alla CA' : ' ha mezza copertura: +2 alla CA') : '';
      let h = x === 20 ? 2 : x === 1 ? 0 : !ca || tot >= ca ? 1 : 0;
      if (h === 1 && p.crit) h = 2;
      res.push(
        Object.assign(
          {
            id: rid() + j,
            e: id,
            to: t.n,
            ti: t.id,
            n: a.n,
            d,
            d2,
            b: a.b,
            tot,
            ca,
            h,
            t: a.t || '',
            dc: a.dc || null,
            dd: a.dd || null,
            w: [cvt, modo === 'auto' ? p.w : '', m > 0 ? 'vantaggio' : m < 0 ? 'svantaggio' : ''].filter(Boolean).join(': ')
          },
          danni(a, h === 2)
        )
      );
      gesto(h ? null : {da: e.id, a: t.id, t: tinta(a), manca: 1});
    });
  }
  // il colpo si vede sul campo: a vuoto subito, a segno quando il danno viene applicato
  const tinta = a =>
      tintaDa(
        (a.d || [])
          .map(x => x[1])
          .concat(a.n || '')
          .join(' ')
      ),
    gesto = o => {
      const c = CA();
      if (c && o) c.gesto(o);
    };
  const danni = (a, cr) => {
    const l = (a.d || []).map(x => [B.tira(x[0], cr), x[1]]);
    return {
      g: l.reduce((t, x) => t + x[0], 0),
      det: l.length > 1 ? l.map(x => x[0] + (x[1] ? ` ${x[1]}` : '')).join(' + ') : (a.d || []).map(x => x[1]).join('')
    };
  };
  // i giocatori rispondono dal telefono (e i danni si applicano da soli); per chi muovi tu il tiro lo fa l'app
  function chiediTS(e, n, dc, d, T, t) {
    T.forEach(x =>
      gesto({
        da: e.id,
        a: x.id,
        t: tintaDa(
          (d || [])
            .map(y => y[1])
            .concat(n)
            .join(' ')
        )
      })
    );
    const g = (d || []).reduce((s, x) => s + B.tira(x[0]), 0),
      pg = T.filter(x => x.id.startsWith('pg:')).map(x => x.id.slice(3));
    if (pg.length) {
      const id = X.ask(
        Object.assign(
          {t: 'save', ab: dc[0], dc: dc[1], a: pg, at: Date.now(), why: n},
          g ? Object.assign({dmg: g}, dc[2] ? {half: 1} : {}) : {}
        )
      );
      res.push({id: rid(), e: e.id, n, rq: id, g, t: t || ''});
    }
    T.filter(x => !x.id.startsWith('pg:')).forEach(x => {
      const k = x.id.slice(3),
        y = nemOf(k),
        b = testo(y.b),
        r = B.d20(),
        v = r + ((y.tsb || {})[dc[0]] != null ? y.tsb[dc[0]] : B.svB(b, dc[0])),
        ok = v >= dc[1],
        q = ok ? (dc[2] ? Math.floor(g / 2) : 0) : g;
      colpisci(x, q);
      X.log(`${x.n} · TS ${ABN[dc[0]]} contro ${n}: ${v}` + (ok ? ', riuscito' : ', fallito') + (q ? ` · −${q} PF` : ''));
    });
  }
  function colpisci(t, g, why) {
    if (!(g > 0)) return;
    if (t.id.startsWith('pg:')) {
      X.send(t.id.slice(3), {op: 'hp', t: 'dmg', n: Math.min(999, g), why});
      return;
    }
    const k = t.id.slice(3),
      n = nemOf(k);
    if (!n.hpM) return;
    const hp = Math.max(0, (n.hp | 0) - g);
    X.saveNem(k, Object.assign({}, n, {hp}));
    X.afterDamage(t.id, g, hp);
  }
  function applica(id, q) {
    const r = res.find(x => x.id === id);
    if (!r || r.fatto) return;
    let g = Math.max(0, parseInt(gF(`ndm:${id}`), 10));
    if (isNaN(g)) g = r.g;
    if (q === 2) g = Math.floor(g / 2);
    const t = EL(r.ti),
      e = EL(r.e);
    if (!t) return;
    if (q === 0) gesto(r.au ? null : {da: r.e, a: r.ti, t: r.tt || 'fisico', manca: 1});
    else gesto({da: r.e, a: r.ti, t: tintaDa(`${r.det || ''} ${r.n}`), n: `−${g}`, crit: r.h === 2 ? 1 : undefined});
    r.fatto = q === 0 ? 'Nessun danno.' : `${g} danni a ${r.to}` + (t.id.startsWith('pg:') ? ': arrivano sulla sua scheda.' : '.');
    if (q !== 0) {
      colpisci(t, g, (e ? e.n : 'Nemico') + `, ${r.n.toLowerCase()}`);
      X.log((e ? e.n : '') + ` → ${r.to}: −${g} PF · ${r.n}`);
    }
    draw();
  }
  // all'inizio del suo turno: la scheda si apre da sola e le azioni che si ricaricano tirano il d6
  function turno() {
    const s = S();
    annuncia(s && s.order);
    if (!s || !s.on || !(s.order || []).length) {
      turnoDi = '';
      return;
    }
    const c = s.order[s.turn],
      k = c ? `${c.id}|${s.round}` : '';
    if (k === turnoDi) return;
    const prima = !turnoDi;
    turnoDi = k;
    if (!c) return;
    ned = '';
    mgo = null;
    agg = '';
    if (c.id.startsWith('pg:')) {
      if (!prima) open = '';
      return;
    }
    if (getKey() || nemOf(c.id.slice(3)).hpM) open = c.id;
    res = [];
    modo = 'auto';
    const n = nemOf(c.id.slice(3)),
      b = testo(n.b);
    if (prima || !b || !n.sp) return;
    const sp = Object.assign({}, n.sp);
    let ch = false;
    if (sp.le) {
      delete sp.le;
      ch = true;
    }
    Object.keys(sp).forEach(i => {
      const m = /ricarica (\d)/.exec((b.az[i] && b.az[i].u) || '');
      if (!m) return;
      const d = B.d6();
      if (d >= +m[1]) {
        delete sp[i];
        ch = true;
      }
      X.log(`${c.n} · ${b.az[i].n}: ` + (d >= +m[1] ? 'di nuovo pronto' : 'non ancora') + ` (d6: ${d})`);
    });
    if (ch) setTimeout(() => X.saveNem(c.id.slice(3), Object.assign({}, nemOf(c.id.slice(3)), {sp})), 0);
  }
  let vist = '';
  function after() {
    lista();
    const s = S();
    if (s && s.on && turnoDi !== vist) {
      vist = turnoDi;
      const c = R.querySelector('.tr.cur');
      if (c && c.scrollIntoView) c.scrollIntoView({block: 'nearest'});
    }
  }
  R.addEventListener(
    'toggle',
    e => {
      const d = e.target.dataset && e.target.dataset.det;
      if (d) DET[d] = e.target.open;
    },
    true
  );
  R.addEventListener('input', e => {
    if (e.target.dataset.f === 'nmq') {
      agq = e.target.value.trim();
      const r = R.querySelector('#nmqr');
      if (r) r.innerHTML = aggS();
      return;
    }
    if (e.target.dataset.f === 'nn') {
      const q = e.target.value.trim();
      if (pick && (!q || (pick.volo && (B.esatto(q) || !q)))) {
        pick = null;
        ['np', 'nc', 'ni'].forEach(f => sF(f, ''));
        draw();
      }
      lista();
    }
  });
  R.addEventListener('keydown', e => {
    const f = e.target.dataset && e.target.dataset.f;
    if (e.key !== 'Enter' || !f) return;
    if (/^(nn|np|nc|ni|nq)$/.test(f)) {
      e.preventDefault();
      aggiungi();
    } else if (f === 'nmq') {
      e.preventDefault();
      const b = R.querySelector('[data-nmi]');
      if (b) dagli(b.dataset.nmi);
    } else if (f === 'scn') {
      e.preventDefault();
      salvaS();
    } else if (f.startsWith('ndm:')) {
      e.preventDefault();
      applica(f.slice(4), 1);
    }
  });
  function click(t, confirmed) {
    const d = t.dataset;
    if (t.id === 'via') PR = BAL = TOL = null;
    if (d.bsc) {
      if (window.__bestiario) window.__bestiario.mostra(d.bsc);
      return true;
    }
    if (d.nms) {
      const [i, q, j] = d.nms.split('|');
      mossa(i, q, +j);
      return true;
    }
    if (d.nlr || d.nrl || d.ntn || d.nts2) {
      const i = d.nlr || d.nrl || d.ntn || d.nts2,
        k = i.slice(3),
        n = nemOf(k),
        sp = Object.assign({}, n.sp || {}),
        o = {};
      if (d.nlr) delete sp.le;
      if (d.nrl) {
        sp.rl = (sp.rl || 0) + 1;
        X.log((EL(i) || {}).n + ' usa una resistenza leggendaria: il tiro salvezza riesce');
      }
      if (d.nts2) sp.ta = S().round || 1;
      if (d.ntn) o.tna = n.tna === 0 ? 1 : 0;
      X.saveNem(k, Object.assign({}, n, o, {sp}));
      draw();
      return true;
    }
    if (d.nma !== undefined) {
      agg = d.nma;
      agq = '';
      sF('nmq', '');
      draw();
      if (agg) {
        if (!MG.ready())
          MG.load()
            .then(() => draw())
            .catch(() => {});
        const i = R.querySelector('[data-f="nmq"]');
        if (i) i.focus({preventScroll: true});
      }
      return true;
    }
    if (d.nmk) {
      come = d.nmk;
      draw();
      return true;
    }
    if (d.nmi) {
      dagli(d.nmi);
      return true;
    }
    if (d.nsb) {
      const e = EL(d.nsb),
        n = e && nemOf(d.nsb.slice(3)),
        b = n && testo(n.b);
      if (b) {
        const v = MS.daBozza(MS.inBozza(b));
        v.n = e.n.replace(/\s+\d+$/, '');
        if (n.hpM) v.pf = n.hpM;
        if (n.ca) v.ca = n.ca;
        SAV[d.nsb] = bestie.salva(v) ? 1 : 0;
        draw();
      }
      return true;
    }
    if (d.bm) {
      const o = trova(d.bm);
      if (o) scegli(o);
      return true;
    }
    if (d.bcx) {
      sF('nn', d.bcx);
      lista();
      return true;
    }
    if (d.bq) {
      const o = trova(d.bq);
      if (!o) return true;
      const b = o.b.az ? B.copia(o.b) : null;
      campoAdd(o.b.n, X.side(), 1, o.b.pf || 0, o.b.ca || 0, o.mod != null ? o.mod : b ? B.mod(b, 'des') : 0, b);
      return true;
    }
    if (d.bdel) {
      if (!confirmed(t, '?', '✕')) return true;
      delete MIEI[d.bdel];
      X.forget(d.bdel);
      MIEI = Object.assign({}, MIEI);
      keepB();
      draw();
      lista();
      return true;
    }
    if (d.bsf !== undefined) {
      sfo = true;
      lista();
      return true;
    }
    if (d.bt !== undefined) {
      tipo = d.bt;
      tutti = false;
      lista();
      return true;
    }
    if (d.btt) {
      tutti = true;
      lista();
      return true;
    }
    if (d.bv) {
      const q = gF('nn') || 'Sconosciuto';
      scegli({b: B.alvolo(q, d.bv, liv()), src: 'volo'}, d.bv);
      return true;
    }
    if (d.bs) {
      if (pick) {
        if (rit) pick = {...pick, b: daEditor(B.copia(pick.b), 'pa')};
        pick.s = Math.max(-2, Math.min(4, pick.s + +d.bs));
        rit = false;
        numeri();
        draw();
      }
      return true;
    }
    if (d.bno !== undefined) {
      pick = null;
      rit = false;
      ['np', 'nc', 'ni'].forEach(f => sF(f, ''));
      draw();
      lista();
      return true;
    }
    if (d.brit !== undefined) {
      rit = true;
      draw();
      return true;
    }
    if (t.id === 'addn') {
      aggiungi();
      return true;
    }
    if (d.gm || d.gp) {
      const g = gruppi()[+(d.gm || d.gp)];
      if (!g) return true;
      const n = nemOf(g.ids[0].slice(3)),
        b = testo(n.b);
      PR = BAL = null;
      if (d.gp) campoAdd(g.n, g.side, 1, n.hpM || 0, n.ca || 0, b ? B.mod(b, 'des') : 0, b);
      else {
        const via = g.ids[g.ids.length - 1];
        X.setOrder(
          S().order.filter(x => x.id !== via),
          S().on ? undefined : {on: false}
        );
        X.dropNem(via.slice(3));
      }
      return true;
    }
    if (d.bil) {
      bilanciaA(d.bil);
      return true;
    }
    if (d.bilx !== undefined) {
      const o = BAL && BAL.o;
      BAL = null;
      PR = null;
      if (o) rimpiazza(o);
      draw();
      return true;
    }
    if (d.ppa !== undefined) {
      PP.open = !PP.open;
      draw();
      return true;
    }
    if (d.ppd) {
      PP.dove = d.ppd;
      draw();
      return true;
    }
    if (d.ppo !== undefined) {
      PP.ora = d.ppo;
      draw();
      return true;
    }
    if (d.ppk) {
      PP.k = d.ppk;
      draw();
      return true;
    }
    if (d.ppg !== undefined) {
      if (!(SIT && gruppi().length)) setSit(null);
      preparaUno();
      return true;
    }
    if (d.ppt !== undefined) {
      materiali().then(() => {
        setSit(Object.assign({}, SIT, {t: situazione(SIT.g, SIT.q && SIT.q.dove)}));
        draw();
      });
      return true;
    }
    if (d.svu !== undefined) {
      const g = gruppi(),
        n = g.reduce((t, x) => t + x.ids.length, 0);
      togli(
        g.flatMap(x => x.ids),
        n > 1 ? `Campo svuotato: ${n} tolti.` : 'Campo svuotato.'
      );
      return true;
    }
    if (d.gx) {
      const g = gruppi()[+d.gx];
      if (g) togli(g.ids, g.ids.length > 1 ? `${g.n}: tolti tutti e ${g.ids.length}.` : `${g.n}: tolto.`);
      return true;
    }
    if (d.tolx !== undefined) {
      rimetti();
      return true;
    }
    if (d.prv !== undefined) {
      calcola();
      return true;
    }
    if (d.prm) {
      oggi = d.prm === '1';
      calcola();
      return true;
    }
    if (d.prx !== undefined) {
      PR = null;
      draw();
      return true;
    }
    if (d.scq !== undefined) {
      salva = true;
      draw();
      const i = R.querySelector('[data-f="scn"]');
      if (i) i.focus();
      return true;
    }
    if (d.scs !== undefined) {
      salvaS();
      return true;
    }
    if (d.scx) {
      if (!confirmed(t, 'Conferma', 'Elimina')) return true;
      SCO = Object.assign({}, SCO);
      delete SCO[d.scx];
      keepS();
      draw();
      return true;
    }
    if (d.scl) {
      const s = SCO[d.scl];
      if (!s) return true;
      let g = [];
      try {
        g = JSON.parse(s.l);
      } catch (e) {}
      g.forEach(x => campoAdd(x.n, x.side === 'al' ? 'al' : 'np', Math.max(1, Math.min(12, x.q || 1)), x.hp, x.ca, x.mod || 0, testo(x.b)));
      return true;
    }
    if (d.nop) {
      open = open === d.nop ? '' : d.nop;
      ned = '';
      draw();
      return true;
    }
    if (d.ntg) {
      if (piu) tg.has(d.ntg) ? tg.size > 1 && tg.delete(d.ntg) : tg.add(d.ntg);
      else tg = new Set([d.ntg]);
      draw();
      return true;
    }
    if (d.npi !== undefined) {
      piu = !piu;
      draw();
      return true;
    }
    if (d.nmo) {
      modo = d.nmo;
      draw();
      return true;
    }
    if (d.nat) {
      const [i, k] = d.nat.split('|');
      attacca(i, +k);
      return true;
    }
    if (d.nmg) {
      const [i, j, x] = d.nmg.split('|'),
        e = EL(i),
        b = e && blk(i.slice(3)),
        M = b && magie(b);
      if (!M) return true;
      const s = MG.trova(x);
      mgo = mgo && mgo.e === i && mgo.n === x && mgo.j === +j ? null : {e: i, j: +j, n: x, lv: M.g[+j].lv || (s ? s.l : 0)};
      draw();
      return true;
    }
    if (d.nml) {
      if (mgo) {
        mgo.lv = +d.nml;
        mgo.done = 0;
      }
      draw();
      return true;
    }
    if (d.nmc) {
      lancia(d.nmc);
      return true;
    }
    if (d.nmx !== undefined) {
      mgo = null;
      draw();
      return true;
    }
    if (d.nap || d.nap2) {
      applica(d.nap || d.nap2, d.nap ? 1 : 2);
      return true;
    }
    if (d.nno) {
      applica(d.nno, 0);
      return true;
    }
    if (d.nsi) {
      const r = res.find(x => x.id === d.nsi);
      if (r) r.h = 1;
      draw();
      return true;
    }
    if (d.ntt) {
      const r = res.find(x => x.id === d.ntt),
        e = r && EL(r.e),
        x = r && EL(r.ti);
      if (!e || !x) return true;
      r.ts = 1;
      chiediTS(e, r.n, r.dc, r.dd, [x], '');
      draw();
      return true;
    }
    if (d.nts) {
      const [i, k] = d.nts.split('|'),
        e = EL(i),
        b = e && blk(i.slice(3));
      if (!b) return true;
      const v = B.d20(),
        m = B.svB(b, k);
      X.log(`${e.n} · TS ${ABN[k]}: ${v + m} (d20 ${v} ${sg(m)})`);
      draw();
      return true;
    }
    if (d.nda) {
      const e = EL(d.nda),
        k = d.nda.slice(3),
        n = nemOf(k);
      if (!e) return true;
      B.load()
        .catch(() => {})
        .then(() => {
          const g = gsDaPf(n.hpM || 20),
            m = B.misura(g),
            c = B.tipico(e.n.replace(/\s+\d+$/, ''), g);
          if (n.hpM) c.pf = n.hpM;
          if (n.ca) c.ca = n.ca;
          X.saveNem(k, Object.assign({hp: c.pf, hpM: c.pf, ca: m[2]}, n, {b: JSON.stringify(c)}));
          ned = d.nda;
          draw();
        });
      return true;
    }
    if (d.ned !== undefined) {
      ned = d.ned;
      draw();
      return true;
    }
    if (d.nok) {
      const k = d.nok.slice(3),
        n = nemOf(k),
        b = blk(k);
      if (b) {
        const c = daEditor(B.copia(b), 'ne');
        c.rit = c.rit || 1;
        X.saveNem(k, Object.assign({}, n, {b: JSON.stringify(c)}));
      }
      ned = '';
      draw();
      return true;
    }
    return false;
  }
  return {
    apri(id) {
      open = id;
      res = [];
      draw();
    },
    dove: () => (SIT && SIT.q && SIT.q.dove) || '',
    prendi,
    bestie,
    capi,
    miei: () => Object.values(miei()),
    L: liv,
    add: (...a) => {
      const t = X.stato();
      campoAdd(...a);
      return !!(t && t.on);
    },
    form,
    campo,
    pronti,
    sheet,
    esito,
    after,
    turno,
    click,
    blk,
    isOpen: id => open === id,
    has: () => gruppi().length > 0,
    sv: (id, ab) => {
      const b = blk(id);
      return b ? B.svB(b, ab) : null;
    }
  };
}
