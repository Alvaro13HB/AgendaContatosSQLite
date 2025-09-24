import React, { useState, useEffect } from "react";
import * as SQLite from "expo-sqlite";
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { View, FlatList, Text, TouchableOpacity, TextInput, Modal, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";


export default function App(){
  
    const [modalVisible, setModalVisible] = useState(false);

    type Contato = {
        id: number;
        nome: string;
        telefone: string;
        email: string;
    }

    const [nome, setNome] = useState("");
    const [telefone, setTelefone] = useState("");
    const [email, setEmail] = useState("");

    const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(null);
    const [contatos, setContatos] = useState<Contato[]>([]);

    useEffect(() => {
        const initDb = async () => {
            const database: SQLite.SQLiteDatabase = await SQLite.openDatabaseAsync("contatos1.db");
            setDb(database);
            await database.execAsync(`
                CREATE TABLE IF NOT EXISTS contatos (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    nome TEXT NOT NULL,
                    telefone TEXT,
                    email TEXT
                );
            `);
        };
        initDb();
    }, []);


    useEffect(() => {
        if (db) {
            carregarContatos();
        }
    }, [db]);


    const carregarContatos = async () => {
        if (!db) return;
        const result = await db.getAllAsync<Contato>("SELECT * FROM contatos;");
        setContatos(result);
    };


    const adicionarContato = async () => {
        if (!db) return;
        if (nome.trim() === "") return;
        try{
            await db.runAsync("INSERT INTO contatos (nome, telefone, email) VALUES (?, ?, ?);", [nome, telefone, email]);
            console.log(nome);
        }
        catch(error){
            console.log(error);
        }
        setNome("");
        setTelefone("");
        setEmail("");
        carregarContatos();
    };


    const atualizarContato = async (id: number, novoNome: string, novoTelefone: string, novoEmail: string) => {
        if (!db) return;
        await db.runAsync("UPDATE contatos SET nome, telefone, email = ?, ?, ? WHERE id = ?;", [novoNome, novoTelefone, novoEmail, id]);
        carregarContatos();
    };


    const deletarContato = async (id: number) => {
        if (!db) return;
        await db.runAsync("DELETE FROM contatos WHERE id = ?;", [id]);
        carregarContatos();
    };


    const renderItem = ({ item }: any) => (
        <View style={styles.contactItem}>
            <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>{item.nome[0]}</Text>
            </View>

            <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{item.nome}</Text>
                <Text style={styles.contactDetail}>{item.telefone}</Text>
            </View>

            <View style={styles.actionIcons}>
                <TouchableOpacity onPress={() => deletarContato(item.id)} style={styles.iconButton}>
                <Ionicons name="trash-outline" size={24} color="#ff3b30" />
                </TouchableOpacity>
            </View>

            <View style={styles.actionIcons}>
                <TouchableOpacity onPress={() => console.log("editando")} style={styles.iconButton}>
                <Ionicons name="pencil-outline" size={24} color="#007aff" />
                </TouchableOpacity>
            </View>
        </View>
    );


    return(
        <View style={styles.container}>
            <FlatList
                data={contatos}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
            />

            <TouchableOpacity style={styles.floatingButton} onPress={() => {setModalVisible(true)}}>
                <Ionicons name="add" color="#fff" size={32} />
            </TouchableOpacity>

            {/* MODAL */}

            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => {
                    setModalVisible(!modalVisible);
                }}
            >
                <KeyboardAvoidingView 
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalView}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Adicionar contato</Text>
                            <TouchableOpacity onPress={() => {setModalVisible(false)}}>
                                <Ionicons name="close" color="#000" size={20} />
                            </TouchableOpacity>
                        </View>

                            <TextInput
                                placeholder="Nome"
                                placeholderTextColor="#888"
                                style={styles.input}
                                value={nome}
                                onChangeText={setNome}
                            />
                            <TextInput
                                placeholder="Telefone"
                                placeholderTextColor="#888"
                                style={styles.input}
                                value={telefone}
                                onChangeText={setTelefone}
                                keyboardType="phone-pad"
                            />
                            <TextInput
                                placeholder="Email"
                                placeholderTextColor="#888"
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                            />

                            <TouchableOpacity style={styles.saveButton} onPress={() => {
                                adicionarContato(); 
                                setModalVisible(false);
                            }}>
                                <Text style={styles.saveButtonText}>Salvar</Text>
                            </TouchableOpacity>
                        
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            {/* MODAL */}

        </View>
    )
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 20,
    color: '#555',
    fontWeight: 'bold',
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  contactDetail: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  actionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
      marginLeft: 16,
  },
  separator: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginLeft: 80,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007aff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  modalView: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 25,
    alignItems: 'stretch',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  input: {
    height: 50,
    backgroundColor: '#f7f7f7',
    borderColor: '#e0e0e0',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: '#007aff',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});