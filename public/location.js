/* location.js — geolocation + Leaflet map */

(function () {
    'use strict';

    var locationBtn = document.getElementById('location-btn');
    var locationStatus = document.getElementById('location-status');
    var locationAddress = document.getElementById('location-address');
    var mapEl = document.getElementById('map');

    if (!locationBtn || !mapEl) return;

    var leafletMap = null;
    var mapMarker = null;

    function setStatus(text) {
        if (locationStatus) locationStatus.textContent = text;
    }

    function showMap(lat, lon) {
        if (typeof L === 'undefined') return;

        if (!leafletMap) {
            leafletMap = L.map('map', { scrollWheelZoom: false }).setView([lat, lon], 16);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '&copy; OpenStreetMap contributors'
            }).addTo(leafletMap);
            mapEl.classList.add('visible');
            setTimeout(function () { leafletMap.invalidateSize(); }, 420);
        } else {
            leafletMap.setView([lat, lon], 16);
            setTimeout(function () { leafletMap.invalidateSize(); }, 420);
        }

        if (mapMarker) {
            mapMarker.setLatLng([lat, lon]);
        } else {
            mapMarker = L.marker([lat, lon]).addTo(leafletMap);
        }
    }

    locationBtn.addEventListener('click', function () {
        if (!('geolocation' in navigator)) {
            setStatus('Your browser does not support location sharing.');
            return;
        }

        if (!window.isSecureContext) {
            setStatus('Location only works on a secure (https) connection.');
            return;
        }

        locationBtn.disabled = true;
        setStatus('Asking for permission...');

        navigator.geolocation.getCurrentPosition(function (position) {
            var lat = position.coords.latitude;
            var lon = position.coords.longitude;

            setStatus('Got it. Looking up the address...');
            showMap(lat, lon);

            fetch('/api/location', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lat: lat, lon: lon })
            })
            .then(function (res) {
                return res.json().then(function (body) {
                    return { ok: res.ok, body: body };
                });
            })
            .then(function (result) {
                locationBtn.disabled = false;
                locationBtn.textContent = 'Location Shared';

                if (result.ok && result.body.success && result.body.address) {
                    locationAddress.textContent = result.body.address;
                    setStatus('Thank you - this is where the page reached you.');
                } else {
                    locationAddress.textContent = lat.toFixed(5) + ', ' + lon.toFixed(5);
                    setStatus('Location saved. Address lookup was not available right now.');
                }
            })
            .catch(function () {
                locationBtn.disabled = false;
                locationBtn.textContent = 'Try Again';
                locationAddress.textContent = lat.toFixed(5) + ', ' + lon.toFixed(5);
                setStatus('Could not reach the server, but here are your coordinates.');
            });
        }, function (error) {
            locationBtn.disabled = false;

            var messages = {
                1: 'Permission denied. That is completely fine - nothing was saved.',
                2: 'Location could not be determined right now.',
                3: 'It took too long. Please try again.'
            };

            setStatus(messages[error.code] || 'Something went wrong while getting your location.');
        }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    });
})();
