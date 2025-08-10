document.addEventListener('DOMContentLoaded', () => {
  const newAdviceButton = document.getElementById('new-advice-btn');
  const adviceIdElement = document.getElementById('advice-id');
  const adviceTextElement = document.getElementById('advice-text');

  async function fetchAdviceAndRender() {
    try {
      if (newAdviceButton) newAdviceButton.disabled = true;
      const randomParam = Math.random().toString(36).slice(2);
      const baseUrl = 'https://api.adviceslip.com/advice';
      const url = `${baseUrl}?nocache=${Date.now()}&r=${randomParam}`;
      let data;

      // Försök direktanrop utan extra headers som triggar preflight
      try {
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        data = await response.json();
      } catch (directError) {
        // Fallback via CORS-proxy om CORS blockerar
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
        const proxyResponse = await fetch(proxyUrl, { cache: 'no-store' });
        if (!proxyResponse.ok) throw directError;
        const text = await proxyResponse.text();
        data = JSON.parse(text);
      }
      const adviceId = data?.slip?.id;
      const adviceText = data?.slip?.advice;

      if (!adviceId || !adviceText) {
        throw new Error('Malformed API response');
      }

      adviceIdElement.textContent = String(adviceId);
      adviceTextElement.textContent = `"${adviceText}"`;
    } catch (error) {
      console.error('Error fetching advice:', error);
      adviceTextElement.textContent = 'Kunde inte hämta nytt råd. Försök igen.';
    } finally {
      if (newAdviceButton) newAdviceButton.disabled = false;
    }
  }

  if (newAdviceButton) {
    newAdviceButton.addEventListener('click', fetchAdviceAndRender);
  }

  // Valfritt: hämta ett nytt råd vid sidladdning så man ser att det fungerar
  fetchAdviceAndRender();
});
  