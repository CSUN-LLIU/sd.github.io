(function () {
    'use strict';
    var box = document.getElementById('lightbox');
    if (!box || !box.showModal) return;
    var big = box.querySelector('img');
    document.querySelectorAll('.figure button').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var src = btn.querySelector('img');
            big.src = src.src; big.alt = src.alt;
            box.showModal();
        });
    });
    box.addEventListener('click', function () { box.close(); });
})();
