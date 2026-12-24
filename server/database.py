import pymysql

def get_db():
    conn = pymysql.connect(
        host="gorbunew.beget.tech",
        user="gorbunew_opp_bd",
        password="opp_bd_1234",
        database="gorbunew_opp_bd",
        port=3306,
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=False
    )
    return conn