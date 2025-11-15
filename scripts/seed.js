/* Script simple pour insérer quelques articles de démonstration */
const mongoose = require('mongoose');
require('dotenv').config();
const Article = require('../src/models/article');

async function main(){
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/footballplus';
  await mongoose.connect(uri);
  await Article.deleteMany({});
  const now = new Date();
  const docs = [
    {title: 'Barça : Flick rêve de donner les clés', slug: 'barca-flick', sport: 'football', excerpt: 'Flick envisage...', author: 'GREG Z.', publishedAt: now, url: 'https://www.sport.fr/football/barca-flick-reve...', image: 'https://img.sport.fr/barca.jpg'},
    {title: 'La défaite de trop pour Vieira', slug: 'vieira-depart', sport: 'football', excerpt: 'Genoa annonce...', author: 'THOMAS SALIS', publishedAt: new Date(now - 1000*60*60), url: 'https://www.sport.fr/football/la-defaite...', image: 'https://img.sport.fr/vieira.jpg'},
    {title: 'NBA : Obi Toppin out jusqu’à la fin du mois de janvier', slug: 'nba-obi-toppin', sport: 'basket', excerpt: 'Obi Toppin va manquer...', author: 'GREG Z.', publishedAt: new Date(now - 1000*60*120), url: 'https://www.sport.fr/basket-nba/nba-obi-toppin-out...', image: 'https://img.sport.fr/obi-toppin.jpg'}
  ];
  await Article.insertMany(docs);
  console.log('Seed done');
  process.exit(0);
}

main().catch(err => {console.error(err); process.exit(1);});
