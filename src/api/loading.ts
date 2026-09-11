let count = 0;

export function addLoading() {
  count++;
  if (count === 1) showLoading();
}

export function removeLoading() {
  count--;
  if (count <= 0) {
    count = 0;
    hideLoading();
  }
}

function showLoading() {
  console.log('loading start');
}

function hideLoading() {
  console.log('loading end');
}
