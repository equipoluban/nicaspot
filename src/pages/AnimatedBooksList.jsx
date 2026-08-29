import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import { Button, List, ListItem, ListItemText, Container, Paper, Typography, TextField, Dialog, DialogActions, DialogContent, DialogTitle, IconButton } from "@mui/material";
import { AiOutlineEdit, AiOutlineDelete } from "react-icons/ai";
import Swal from "sweetalert2"; // Importar SweetAlert2

const AnimatedBooksList = () => {
  const [books, setBooks] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [newBookTitle, setNewBookTitle] = useState("");
  const [editBookId, setEditBookId] = useState(null);
  const [editBookTitle, setEditBookTitle] = useState("");
  const navigate = useNavigate();

  // Cargar libros desde Firestore
  const loadBooks = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "animatedBooks"));
      const booksList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setBooks(booksList);
    } catch (error) {
      console.error("Error loading books:", error);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  // Abrir modal para crear un nuevo libro
  const handleOpenModal = () => {
    setOpenModal(true);
  };

  // Cerrar modal
  const handleCloseModal = () => {
    setOpenModal(false);
    setNewBookTitle("");
    setEditBookId(null);
    setEditBookTitle("");
  };

  // Crear un nuevo libro
  const handleCreateBook = async () => {
    if (!newBookTitle.trim()) {
      alert("Por favor, ingresa un nombre para el libro.");
      return;
    }

    try {
      const newBook = {
        title: newBookTitle,
        pages: [],
        createdAt: new Date().toISOString(),
      };
      const docRef = await addDoc(collection(db, "animatedBooks"), newBook);
      setBooks([...books, { id: docRef.id, ...newBook }]);
      handleCloseModal();
    } catch (error) {
      console.error("Error creating new book:", error);
    }
  };

  // Editar el nombre de un libro
  const handleEditBook = async () => {
    if (!editBookTitle.trim()) {
      alert("Por favor, ingresa un nombre para el libro.");
      return;
    }

    try {
      await updateDoc(doc(db, "animatedBooks", editBookId), {
        title: editBookTitle,
      });
      const updatedBooks = books.map((book) =>
        book.id === editBookId ? { ...book, title: editBookTitle } : book
      );
      setBooks(updatedBooks);
      handleCloseModal();
    } catch (error) {
      console.error("Error updating book:", error);
    }
  };

  // Eliminar un libro con confirmación de SweetAlert2
  const handleDeleteBook = async (bookId) => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "¡No podrás revertir esto!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#1976d2",
      cancelButtonColor: "#757575",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        await deleteDoc(doc(db, "animatedBooks", bookId));
        const updatedBooks = books.filter((book) => book.id !== bookId);
        setBooks(updatedBooks);
        Swal.fire("¡Eliminado!", "El libro ha sido eliminado.", "success");
      } catch (error) {
        console.error("Error deleting book:", error);
        Swal.fire("Error", "No se pudo eliminar el libro.", "error");
      }
    }
  };

  // Navegar al editor de libros
  const navigateToEditor = (bookId) => {
    navigate(`/animated-books/${bookId}`);
  };

  return (
    <Container>
      <Paper elevation={3} style={{ padding: "20px", marginTop: "20px" }}>
        <Typography variant="h4" gutterBottom>
          Libros Animados
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={handleOpenModal}
          style={{ marginBottom: "20px" }}
        >
          Crear Nuevo Libro
        </Button>
        <List>
          {books.map((book) => (
            <ListItem
              key={book.id}
              button // Hace que el ListItem sea clickeable
              onClick={() => navigateToEditor(book.id)} // Navegar al editor
              secondaryAction={
                <>
                  <IconButton
                    edge="end"
                    aria-label="edit"
                    onClick={(e) => {
                      e.stopPropagation(); // Evita que el clic en el ícone propague el evento al ListItem
                      setEditBookId(book.id);
                      setEditBookTitle(book.title);
                      setOpenModal(true);
                    }}
                  >
                    <AiOutlineEdit />
                  </IconButton>
                  <IconButton
                    edge="end"
                    aria-label="delete"
                    onClick={(e) => {
                      e.stopPropagation(); // Evita que el clic en el ícone propague el evento al ListItem
                      handleDeleteBook(book.id);
                    }}
                  >
                    <AiOutlineDelete />
                  </IconButton>
                </>
              }
            >
              <ListItemText
                primary={book.title}
                secondary={`Creado el: ${new Date(book.createdAt).toLocaleDateString()}`}
              />
            </ListItem>
          ))}
        </List>
      </Paper>

      {/* Modal para crear o editar un libro */}
      <Dialog open={openModal} onClose={handleCloseModal}>
        <DialogTitle style={{ textAlign: "center", fontWeight: "bold" }}>
          {editBookId ? "Editar Libro" : "Crear Nuevo Libro"}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Nombre del Libro"
            fullWidth
            value={editBookId ? editBookTitle : newBookTitle}
            onChange={(e) =>
              editBookId
                ? setEditBookTitle(e.target.value)
                : setNewBookTitle(e.target.value)
            }
            style={{ marginBottom: "20px" }}
          />
        </DialogContent>
        <DialogActions style={{ justifyContent: "space-between", padding: "16px 24px" }}>
          <Button
            onClick={handleCloseModal}
            style={{ color: "#757575", fontWeight: "bold" }}
          >
            Cancelar
          </Button>
          <Button
            onClick={editBookId ? handleEditBook : handleCreateBook}
            style={{ backgroundColor: "#1976d2", color: "white", fontWeight: "bold" }}
          >
            {editBookId ? "Guardar Cambios" : "Crear"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AnimatedBooksList;
