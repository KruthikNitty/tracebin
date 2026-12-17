const { API_KEY, API_URL = 'http://localhost:4000' } = process.env;
if (!API_KEY) throw new Error('Run as: API_KEY=tb_... npm run seed');

function loadUser(id) { throw new TypeError(`Cannot read user ${id}`); }
function checkout(total) { throw new RangeError(`Invalid amount ${total}`); }

for (const fail of [() => loadUser(1), () => loadUser(2), () => loadUser(3), () => checkout(-5)]) {
  try {
    fail();
  } catch ({ name, message, stack }) {
    const res = await fetch(`${API_URL}/api/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': API_KEY },
      body: JSON.stringify({ name, message, stack }),
    });
    console.log(res.status, await res.json());
  }
}
