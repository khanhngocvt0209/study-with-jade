const params = new URLSearchParams(location.search);
document.querySelector('#next').value = params.get('next') || '';
if (params.get('error') === 'invalid') document.querySelector('#error').hidden = false;
