# Casa Cipó 3D — apresentação conceitual

Experiência 3D conceitual desenvolvida pelo Casa 3D Studio.
Demonstração independente, sem aprovação ou vínculo oficial com a incorporadora.

Site estático (HTML + JavaScript com Three.js via CDN). Não precisa de build:
publique a pasta raiz como site estático (por exemplo, na Vercel com o preset "Other").

Plantas, poltronas, mesa de centro, pisos, lâminas de madeira e céus em HDRI:
[Poly Haven](https://polyhaven.com) (CC0). Modelos e HDRIs vêm empacotados em
módulos `.js` (base64) para funcionar em qualquer hospedagem estática.

## Atualizar contato e disponibilidade

Edite só o arquivo `js/config.js`:
- `CONTATO.whatsapp`: número do corretor (com DDI e DDD) para mostrar o botão "Falar com corretor";
- `STATUS`: situação de cada unidade (`disponivel`, `reservado` ou `vendido`);
- `STUDIO.contato`: link de contato do Casa 3D Studio.

Modo estande: abra o link com `#stand` no final.
