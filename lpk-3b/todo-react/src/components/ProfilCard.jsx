import { identitas } from "../data/identitas";
import foto from "../assets/foto-arya.jpg";

export default function ProfilCard() {
  return (
    <section className="profil" aria-label="Identitas mahasiswa">
      <div className="profil-atas">
        <img
          className="foto"
          src={foto}
          alt={`Foto ${identitas.nama}`}
          width="360"
          height="480"
        />

        <div className="profil-ringkas">
          <span className="profil-kampus">{identitas.kampus}</span>
          <dl className="profil-data">
            <div>
              <dt>NIM</dt>
              <dd>{identitas.nim}</dd>
            </div>
            <div>
              <dt>Kelas</dt>
              <dd>{identitas.kelas}</dd>
            </div>
          </dl>
        </div>
      </div>

      <h2 className="profil-nama">{identitas.nama}</h2>
      <p className="profil-prodi">{identitas.prodi}</p>

      <div className="profil-matkul">
        <strong>{identitas.matkul}</strong>
        <span>{identitas.praktikum}</span>
      </div>
    </section>
  );
}
