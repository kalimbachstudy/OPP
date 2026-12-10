import os
import psycopg2

def get_connection():
    return psycopg2.connect(
        dbname="opp_bd",
        user="postgres",
        password=os.environ.get("PGPASSWORD", ""),
        host="localhost",
        port="5432"
    )

def main():
    conn = get_connection()
    conn.autocommit = True
    try:
        with conn.cursor() as cur:
            print("Подключение к БД успешно...")
            
            cur.execute("SELECT user_id FROM user_auth WHERE user_login = 'admin'")
            if cur.fetchone():
                print("[INFO] Пользователь 'admin' уже существует. Пропускаем.")
                return

            cur.execute("""
                INSERT INTO users (user_name, user_surname, user_patronymic, role_id, sex) 
                VALUES ('Иван', 'Иванов', 'Иванович', 3, 'мужской')
                RETURNING user_id
            """)
            admin_id = cur.fetchone()[0]
            
            cur.execute("""
                INSERT INTO user_auth (user_id, user_login, user_password) 
                VALUES (%s, 'admin', '1')
            """, (admin_id,))
            
            print("[OK] Администратор (логин: admin, пароль: 1) успешно создан!")

    except Exception as e:
        print(f"[FAIL] Ошибка при создании админа: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    main()