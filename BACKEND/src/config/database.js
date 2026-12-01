/**
 * config/database.js
 * ---------------------------------------------------------------------
 * Clase Database: encapsula el pool de conexiones de mysql2/promise.
 * Se exporta UNA sola instancia (singleton) que comparte toda la app.
 *
 *   db.ejecutar(sql, params)     -> filas (SELECT) o resultado (INSERT/UPDATE)
 *   db.obtenerUno(sql, params)   -> primera fila o null
 *   db.conTransaccion(async (conexion) => {...})
 *                                -> BEGIN / COMMIT, o ROLLBACK si algo falla
 *
 * Todas las consultas van PARAMETRIZADAS con "?" (nunca concatenar datos
 * del usuario en el SQL).
 */

const mysql = require('mysql2/promise');
const config = require('./env');

class Database {
  #pool;
  #estaConectada;

  constructor() {
    this.#pool = null;
    this.#estaConectada = false;
  }

  get estaConectada() {
    return this.#estaConectada;
  }

  /** El pool se crea la primera vez que se necesita (creacion perezosa). */
  get pool() {
    if (this.#pool === null) {
      this.#crearPool();
    }
    return this.#pool;
  }

  #crearPool() {
    this.#pool = mysql.createPool({
      host: config.baseDatos.host,
      port: config.baseDatos.puerto,
      user: config.baseDatos.usuario,
      password: config.baseDatos.clave,
      database: config.baseDatos.nombre,
      waitForConnections: true,
      connectionLimit: config.baseDatos.limiteConexiones,
      queueLimit: 0,
      charset: 'utf8mb4',
      timezone: 'local',
      decimalNumbers: false
    });
  }

  async verificarConexion() {
    const conexion = await this.pool.getConnection();
    try {
      await conexion.ping();
      this.#estaConectada = true;
      return true;
    } finally {
      conexion.release();
    }
  }

  async ejecutar(sql, parametros = []) {
    const [filas] = await this.pool.execute(sql, parametros);
    return filas;
  }

  async obtenerUno(sql, parametros = []) {
    const filas = await this.ejecutar(sql, parametros);
    if (!Array.isArray(filas) || filas.length === 0) {
      return null;
    }
    return filas[0];
  }

  /**
   * Ejecuta "trabajo" dentro de una transaccion. Si trabajo lanza un error
   * se hace ROLLBACK y el error se propaga; si termina bien, COMMIT.
   */
  async conTransaccion(trabajo) {
    const conexion = await this.pool.getConnection();
    try {
      await conexion.beginTransaction();
      const resultado = await trabajo(conexion);
      await conexion.commit();
      return resultado;
    } catch (error) {
      await conexion.rollback();
      throw error;
    } finally {
      conexion.release();
    }
  }

  async cerrar() {
    if (this.#pool !== null) {
      await this.#pool.end();
      this.#pool = null;
      this.#estaConectada = false;
    }
  }
}

module.exports = new Database();
