// ════════════════════════════════════════════════════════════
//  NOTES DE LES CANÇONS
//  Escriu entre les dues ratlles ` com si fos un document de text.
//
//  · Cada cançó comença amb == i el nom (el mateix que a repertori.js).
//  · Una línia en blanc separa les parts de la cançó (Part A, Part B...).
//  · Per posar nom a una part, escriu -- i el nom just abans:
//        -- Introducció
//        -- Tornada
//  · Per afegir una segona veu, escriu >> i el nom de la veu
//    davall de la primera; tot el que vengui després és d'aquesta veu:
//        >> 2a veu
//    A la web sortiran botons per triar quina veu vols veure.
//  · REPETICIONS (x2, x3...):
//      - x2 en una línia tota sola = es repeteixen TOTES les línies
//        de damunt, des del principi de la part (o des de l'anterior x2).
//        A la web surten marcades amb una barra a l'esquerra i «× 2».
//      - Si només s'ha de repetir un tros del mig, posa [ tot sol
//        en una línia just abans d'on comença la repetició:
//            Do re mi
//            [
//            Fa sol la      ← només aquestes dues
//            Sol fa mi      ← es repeteixen
//            x2
//      - x2 al final d'una línia (Do re mi fa x2) = només es
//        repeteix aquella línia.
//  · (1) i (2) al principi d'una línia = primera i segona volta.
//  · Un apòstrof després d'una nota (DO’ o DO') = octava de dalt.
//  · Si una cançó té notes però no és a cap llista, surt a
//    "Altres peces amb notes", al final del repertori complet.
//  · No esborris les dues ratlles ` del principi i del final.
// ════════════════════════════════════════════════════════════

var NOTES_TEXT = `

== Mestre Guillemet
Do re mi mi mi mi fa mi re do
Do re mi mi mi mi fa mi re
Re mi fa fa fa fa sol fa mi do
Re mi fa mi re si do re mi re do
X2

Do re mi mi mi mi re mi fa
Si do re re re re do re mi
Do re mi mi mi mi re mi fa
Fa sol fa mi do mi re si re do
X2

== La Colombina
Re la re la sol fa mi re 
Fa mi fa re fa mi fa re 
La la sol fa mi re 
La la, la la la si’ do’ re la
La la la la la sol fa mi
Sol sol sol sol la re
La la la re, la la la la 
Re re mi mi fa fa sol 
Fa mi re mi re

>> 2a veu
Re fa sol fa mi re la la re 
Re la re sol re la re sol
Re re re fa sol la re
Re fa, fa fa fa re la re re 
Re re re re re re re fa
Mi mi mi mi fa re
Fa fa fa re, fa fa fa fa re re
La la do’ do’ si’, la sol fa mi re

== Dansa Basca
Sol sol fa mi mi
Re mi  fa re mi do
Sol sol fa mi mi 
Re mi fa re do
X2

Re re re re re
Sol fa mi re mi do
Re re re re re 
Sol fa mi re do
X2

== Sa Patxanguera
Mi mi re do re mi re do mi mi
Do do re mi mi mi re mi re do do
Sol sol sol sol sol sol la si la sol sol sol
Mi do re mi mi mi re mi re do do

Do’ sol do’ sol do’ sol la sol fa mi fa la sol
Do sol do sol do sol la sol fa mi re do

Mi re mi fa sol la fa la sol fa mi re sol mi do
Mi re mi fa sol la fa sol sol sol la sol fa mi re do

== Bourrée
Re mi fa sol la fa re la fa re la
La sol fa la sol mi
Sol mi do sol mi do sol
Sol fa mi fa re
X2

Fa la sol fa mi fa re
Do re fa mi re mi fa re
Fa la sol fa mi fa re
Do re fa sol fa fa mi re
X2

== Jo i un Pastor
Do re mi do
Re mi fa mi re do do si
Do re mi do
Re mi fa mi re do sol
X2

Mi fa sol sol fa mi la 
Re mi fa fa mi re sol
Mi fa sol sol fa mi la la 
Sol la sol fa mi re do
X2

== Plou i Fa Sol / No En Volem Cap
-- No en volem cap...
Sol mi fa sol
La fa fa fa la sol mi
Sol mi fa sol
La fa fa fa sol mi
X2

-- Volem, volem, volem...
Do la la la la la 
La la do’ si’ la la sol
Mi sol sol sol sol sol
La fa fa fa sol mi
X2

== Ball de l’Ós
La re, re mi fa sol la re re
Re fa re fa mi do do
La re la re la re re
Mi fa fa mi do re re 
X2

Re fa re fa mi do do
Re fa re fa sol
Fa sol la la sol fa fa mi
Re fa mi do re re
X2

== Batalla PV
La re re la mi mi la 
fa la si do si la
Re re la, fa la sol fa mi re 
La do re la do si la, 
la fa la do la
La do re la do si la 
la fa mi do re

Re re re mi mi re mi fa do mi re re mi re fa mi fa mi 
La fa mi re fa mi re, mi la mi la fa sol sol fa mi sol fa mi
La sol fa mi re re

== El Bon Jesús
Sol mi do sol mi do
La sol fa la sol fa mi re 
Sol mi do sol mi do 
La sol fa la sol fa mi re do 
X2

Sol do’ si’ la sol
Mi re mi fa mi re mi fa sol mi do
Sol do’ si’ la sol
Mi re mi fa fa mi fa re do
X2

>> 2a veu
Do mi sol do 
mi sol fa mi re 
fa mi re do si do
Mi sol do 
mi sol fa mi re 
fa mi re do si do
X2

Mi mi mi mi do
Mi mi mi mi do
Re mi fa fa mi re
Mi fa mi mi mi mi do
X2


== Dharma
Do re mi fa sol x5
Sol sol sol
Do re mi fa sol
La fa sol mi re do
Do re mi fa sol 
La fa sol mi ( fa sol fa mi )
Sol fa mi re, mi do
Re si do re
Sol fa mi re, mi do
Fa mi

La re re la sol sol la fa fa la sol la sol
La re re la sol sol la fa mi re

Re do re do re do re mi fa mi 
Re do re do re mi fa mi re

== Sa Calera
Sol mi sol la fa mi re fa mi do
Sol mi sol la fa mi re do x2
Do la sol la sol fa mi re fa mi do
Do la sol  la sol fa re mi fa sol la
La do’ la sol la sol fa mi re fa mi do
Do la sol re mi fa sol la sol sol

Do do mi si re do
Do mi si re do
Do la sol fa fa re mi fa sol la sol sol

== Jota des Vermar
Sol mi sol mi do, sol mi do do
Sol mi sol mi fa fa re si si
Sol mi sol mi fa fa re si si
Sol mi sol mi fa mi re do
X2

Do do la la sol fa fa
Do’ si do’ la sol sol fa mi mi
Sol sol fa fa mi re re 
Fa fa mi re mi fa sol sol
(Fa fa fa mi re do)
X2

== L'Oferta des Homes i ses Dones
do si do re mi fa re fa mi re do si do re do x2
la’ sol fa mi re
re do re, mi fa sol re, mi fa sol re, sol mi fa sol la’ sol fa mi 
re do re, mi fa sol re, mi fa sol do x2

do’ sí’ la sol fa sol la la, do’ si’ do la sol fa mi fa sol sol x2
Sol sol sol sol sol fa la fa re re 
mi do re si do re mi re do do sol sol sol sol sol fa la fa re re 
mi do re si do re mi re do’

mi do, fa mi fa sol fa fa 
sol re, mi re mi fa mi mi 
sol do, mi do re mi re re 
mi do re si do re mi re do x2

== Colorins
Do re mi fa re mi
Re do mi mi fa re
Si do re mi re
Si do re si fa si re do
x2

Sol mi do mi re do
La la la la la si la sol fa
Fa mi re mi do re si
Sol sol sol sol sol la sol fa mi
x2


== Ball de Noces
Sol fa mi re do si do re mi fa re la sol mi
Sol fa mi re do si do re mi fa re mi do
x2

Mi fa sol do’ si’ la sol la sol
Mi fa sol la sol fa mi re do
x2
-- Per acabar
Sol la si do’


== Bolero de Pòrtol
Mi mi do re mi sol fa mi
Fa sol fa mi re mi
Sol fa mi mi mi re do re
Mi fa sol fa mi re mi

Mi mi do re mi sol fa mi
Fa sol fa mi re mi
Sol fa mi mi mi re do re
Mi fa sol fa mi re do

Do mi sol si♭ la sol fa mi fa sol la si♭
La la sol re mi re mi fa sol fa mi re do

== Bolero de Santa Maria

Do mi fa sol la sol fa la sol
La fa sol mi re mi re do re mi
Do mi fa sol la sol fa la sol
La sol fa mi re mi re do si do

Do mi re fa sol fa mi re mi
Fa mi re do re mi re do re mi
Do mi re fa sol fa mi re mi
Fa mi re do re mi re do si do

Do mi sol do’ do’ si’ la sol
La sol fa mi re mi re do re mi
Do mi sol do’ do’ si’ la sol
La sol fa mi re mi re do si do

== Bolero de Valldemossa

Do do re mi do re mi fa re
Si do re si do re mi do
x2

Do mi sol do’ sol la si’ la
Do’ si’ la sol re mi fa mi
Mi mi fa sol la si’ la sol fa mi
Mi fa mi re do si re do


== Cantiga

Re la la sol fa fa sol la
Re re la la sol fa mi re fa
Re la la sol fa fa sol la
Re re la la sol fa mi re do re
x2

La si’ do’ la si’ do’ si’ la
Sol la la si’ la sol fa sol fa
La si’ do’ la si’ do’ si’ la
Sol la la si’ la sol fa mi re do re
x2

== Dansa de la Mort

La la sol la sol fa fa mi re do re mi re re
La la sol la sol fa fa mi re do re mi re

Sol fa mi re mi fa mi la sol fa re mi do re re
Sol fa mi re mi fa mi la sol fa re mi do re

Re re do re mi fa fa sol la fa sol mi fa sol fa mi re
Re re do re mi fa fa sol la fa sol mi re

Do re mi fa sol la la la do’ si’ la sol mi do
Sol fa mi fa mi re do re mi fa sol la
Do re mi fa sol la la la do’ si’ la sol mi do
Sol fa mi fa mi re fa mi do re re

== Es Pineros
La sol fa mi re mi do do mi re fa re fa mi do do
La sol fa mi re mi do do mi re la sol la do
x2

Do re mi fa mi fa sol la sol do’ si’ la sol fa mi re re do re fa mi
Do re mi fa mi fa sol la sol do’ si’ la sol fa mi re re do si re do
x2

`;