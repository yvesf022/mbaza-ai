export async function getLocalResponses(section) {
  try {
    const res = await fetch(`/data/${section}.json`);
    if (!res.ok) throw new Error('no data');
    return await res.json();
  } catch (e) {
    return null;
  }
}
