const fs = require('fs');

const namesPath = 'app/src/main/assets/www/data/names_index.json';
const namesList = JSON.parse(fs.readFileSync(namesPath, 'utf8'));

const huToPtNames = {
  "Ábrahám": "Abraão",
  "Ábrám": "Abrão",
  "Ádám": "Adão",
  "Ábel": "Abel",
  "Áron": "Arão",
  "Ámós": "Amós",
  "Mózes": "Moisés",
  "Dávid": "Davi",
  "Jézus": "Jesus",
  "Pál": "Paulo",
  "Péter": "Pedro",
  "János": "João",
  "József": "José",
  "Jakab": "Jacó / Tiago",
  "Jákób": "Jacó",
  "Salamon": "Salomão",
  "Ézsau": "Esaú",
  "Ézsaú": "Esaú",
  "Noé": "Noé",
  "Mária": "Maria",
  "Saul": "Saul",
  "Sámuel": "Samuel",
  "Illés": "Elias",
  "Elizeus": "Eliseu",
  "Dániel": "Daniel",
  "Ésaiás": "Isaías",
  "Jeremiás": "Jeremias",
  "Ezékiel": "Ezequiel",
  "Sára": "Sara",
  "Sárai": "Sarai",
  "Ráhel": "Raquel",
  "Lea": "Lia",
  "Ruth": "Rute",
  "Eszter": "Ester",
  "Jób": "Jó",
  "Jonathán": "Jônatas",
  "Absolon": "Absalão",
  "Gedeon": "Gideão",
  "Sámson": "Sansão",
  "Lót": "Ló",
  "Bálám": "Balaão",
  "Káin": "Caim",
  "Set": "Sete",
  "Melkisédek": "Melquisedeque",
  "Lázár": "Lázaro",
  "Márta": "Marta",
  "Simon": "Simão",
  "Tamás": "Tomé",
  "András": "André",
  "Fülöp": "Filipe",
  "Bertalan": "Bartolomeu",
  "Máté": "Mateus",
  "Márk": "Marcos",
  "Lukács": "Lucas",
  "Timótheus": "Timóteo",
  "Titusz": "Tito",
  "István": "Estêvão",
  "Barnabás": "Barnabé",
  "Kornélius": "Cornélio",
  "Nikodémus": "Nicodemos",
  "Zákeus": "Zaqueu",
  "Kajafás": "Caifás",
  "Pilátus": "Pilatos",
  "Heródes": "Herodes",
  "Nabukodonozor": "Nabucodonosor",
  "Czirusz": "Ciro",
  "Dárius": "Dario",
  "Belsazár": "Belsazar",
  "Hámán": "Hamã",
  "Mardokeus": "Mardoqueu",
  "Zorobábel": "Zorobabel",
  "Ezsdrás": "Esdras",
  "Nehémiás": "Neemias",
  "Zakariás": "Zacarias",
  "Malakiás": "Malaquias",
  "Habakuk": "Habacuque",
  "Sofóniás": "Sofonias",
  "Aggeus": "Ageu",
  "Mikeás": "Miqueias",
  "Náhum": "Naum",
  "Jónás": "Jonas",
  "Abdiás": "Obadias",
  "Jóel": "Joel",
  "Hóseás": "Oseias"
};

for (const item of namesList) {
  const ptName = huToPtNames[item.name];
  if (ptName) {
    item.namePt = ptName;
    item.displayName = `${ptName} (${item.name})`;
  } else {
    item.namePt = item.name;
    item.displayName = item.name;
  }
}

fs.writeFileSync(namesPath, JSON.stringify(namesList, null, 2));
console.log('Nomes atualizados com sucesso com correspondência em português!');

