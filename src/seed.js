const bcrypt = require('bcrypt');
const { getDB } = require('./db');

const hamsters = [
    { name: 'Skibidi Kołowrotek', breed: 'Syryjski', powerW: 120, description: 'Kręci tak szybko, że nikt nie wie, czy to jeszcze kołowrotek, czy już portal. Wraca z każdej zmiany odrobinę mniej sobą.' },
    { name: 'Sigma Grindset Gienek', breed: 'Dżungarski', powerW: 90, description: 'Wstaje o 3:47, kręci 16 godzin, nie zna słowa urlop. Twierdzi, że odpoczynek to mentalność biedaka. Ma półtora roku i depresję.' },
    { name: 'Tung Tung Tung Chomikur', breed: 'Roborowski', powerW: 35, description: 'Nie wiadomo skąd się wziął. Nie wiadomo, czemu stuka. Nie zadawaj pytań, po prostu podłącz pralkę.' },
    { name: 'Bombardiro Chomikilo', breed: 'Syryjski', powerW: 250, description: 'Najsilniejszy w stajni. Podczas jego zmiany sąsiedzi skarżą się na wycie, iskry i zapach przypalonych trocin.' },
    { name: 'Rizzler Ryszard', breed: 'Chiński', powerW: 70, description: 'Ma więcej aury niż Twój elektryk. Kręci tylko wtedy, gdy ktoś patrzy, więc rezerwacja obejmuje obowiązek kibicowania.' },
    { name: 'Ohio Olek', breed: 'Campbella', powerW: 60, description: 'Przyjechał z Ohio. Nikt nie wie, co tam widział. Od tamtej pory kręci w przeciwną stronę i prąd ma lekko podejrzane napięcie.' },
    { name: 'Pan Kołek z HR', breed: 'Dżungarski', powerW: 45, description: 'Nie kręci. Organizuje spotkania o kręceniu. Wliczony w cenę każdej rezerwacji, nie da się go wyłączyć.' },
    { name: 'Wiecznie Zmęczony Waldek', breed: 'Roborowski', powerW: 15, description: 'Jego poprzednicy nie przetrwali zmiany nocnej, więc on też nie ma złudzeń. Produkuje głównie westchnienia.' }
];

async function seed() {
    const db = getDB();

    await db.collection('users').updateOne(
        { username: 'admin' },
        { $set: { username: 'admin', password: await bcrypt.hash('admin', 10), role: 'admin' } },
        { upsert: true }
    );

    if (await db.collection('hamsters').countDocuments() === 0) {
        await db.collection('hamsters').insertMany(hamsters);
    }
}

module.exports = seed;
