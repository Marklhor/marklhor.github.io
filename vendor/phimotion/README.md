# PhiMotion · MPL-2.0

PhiMotion author — Marklhor

Source project [TimmyWeatherhead/PhiMotion](https://github.com/TimmyWeatherhead/PhiMotion).
Update LICENSE and all four modules together (index, domain, cloud and render).
The local snapshot can include unpublished changes. Identify it by the SHA-256
digests in the generated phimotion/manifest.json. The build publishes matching
source text at phimotion/index.html. Run npm run build -- --outDir dist-phimotion
then node check-motion.mjs to compare the exported bytes with the local snapshot.
The digests identify content. They do not authenticate the publisher.

For a local candidate, tag and commit stay null until the release references exist.
Keep benchmarks/geometry.js with this snapshot for the browser checks. It is
test-only and excluded from the runtime bundle. With Chrome and the declared
development dependencies installed, build into dist-phimotion and run npm run
test:motion. A neighbouring PhiMotion checkout is unnecessary.

## Integrity check / Contrôle d’intégrité

The build checks metadata and source bytes against integrity.json. Update this
reference from an independently checked Git commit, never from a modified
vendor tree. Keep the published release pinned while testing a new candidate
in isolation. Checksums do not authenticate the publisher.

La compilation compare les métadonnées et les sources à integrity.json.
Mettre à jour cette référence depuis un commit Git vérifié indépendamment.
Ne jamais la régénérer depuis une copie locale modifiée. Conserver la version
publiée pendant les essais isolés de la prochaine candidate.
