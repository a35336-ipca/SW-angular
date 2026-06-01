const params = new URLSearchParams(window.location.search);
const errorMessage = document.getElementById('errorMessage');

if (params.get('error')) {
  errorMessage.textContent = 'Email ou senha inválidos. Tente novamente.';
}
