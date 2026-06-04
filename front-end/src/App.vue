<script setup>
import { ref, onMounted } from 'vue'
import { getUsers, createUser, updateUser, deleteUser, downloadUsers } from './services/userService'

const users = ref([])
const page = ref(1)
const totalPage = ref(0)
const showModal = ref(false)
const isEdit = ref(false)
const errors = ref({})

const form = ref({
  id: null,
  name: '',
  email: '',
  tagihan: null,
})

const validate = () => {
  errors.value = {}

  if (!form.value.name.trim()) {
    errors.value.name = 'Nama wajib diisi'
  }

  if (!form.value.email.trim()) {
    errors.value.email = 'Email wajib diisi'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
    errors.value.email = 'Format email tidak valid'
  }

  if (
    form.value.tagihan === null ||
    form.value.tagihan === undefined ||
    form.value.tagihan === ''
  ) {
    errors.value.tagihan = 'Tagihan wajib diisi'
  } else if (form.value.tagihan <= 0) {
    errors.value.tagihan = 'Tagihan harus lebih dari 0'
  }

  return Object.keys(errors.value).length === 0
}

const fetchUsers = async () => {
  try {
    const content = await getUsers(page.value)
    users.value = content.data
    totalPage.value = content.totalPages
  } catch (error) {
    console.log(error)
    alert(error.response.data.sqlMessage)
  }
}

const changePage = async (newPage) => {
  page.value = newPage
  await fetchUsers()
}

const openModal = () => {
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  errors.value = {}
}

const newForm = () => {
  isEdit.value = false
  form.value = {
    id: null,
    name: '',
    email: '',
    tagihan: null,
  }
  openModal()
}

const saveModal = async () => {
  if (!validate()) {
    return undefined
  }

  try {
    if (isEdit.value) {
      await updateUser(form.value.id, form.value)
      isEdit.value = false
    } else {
      await createUser(form.value)
    }
    closeModal()
    await fetchUsers()
  } catch (error) {
    console.error(error)
    alert('Gagal menyimpan data:', error.response.data.sqlMessage)
  }
}

const editUser = (user) => {
  form.value = { ...user }
  isEdit.value = true
  openModal()
}

const removeUser = async (id) => {
  try {
    await deleteUser(id)
    await fetchUsers()
  } catch (error) {
    console.log(error)
    alert(error.response.data.sqlMessage)
  }
}

const fetchReport = async () => {
  try {
    const blob = await downloadUsers()

    const url = window.URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = 'data_tagihan.xlsx'

    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.log(error)
    alert('Gagal download file')
  }
}

const formatRp = (value) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
  }).format(value)
}

onMounted(() => {
  fetchUsers()
})
</script>

<template>
  <div class="container">
    <h1 class="title">Daftar Tagihan Belum Dibayar</h1>

    <div class="form">
      <button @click="newForm">New</button>
      <button @click="fetchReport">Download</button>
    </div>

    <div v-if="showModal" class="modal">
      <div class="modal-content">
        <h3>Tambah Baru</h3>
        <div>
          <label>Nama</label>
          <input v-model="form.name" />
          <small v-if="errors.name" class="error">
            {{ errors.name }}
          </small>
        </div>
        <div>
          <label>Email</label>
          <input v-model="form.email" />
          <small v-if="errors.email" class="error">
            {{ errors.email }}
          </small>
        </div>
        <div>
          <label>Tagihan (dalam Rupiah)</label>
          <input type="number" v-model.number="form.tagihan" />
          <small v-if="errors.tagihan" class="error">
            {{ errors.tagihan }}
          </small>
        </div>

        <br />

        <div class="modal-actions">
          <button @click="saveModal">Save</button>
          <button @click="closeModal">Cancel</button>
        </div>
      </div>
    </div>

    <table border="1" cellpadding="10">
      <thead>
        <tr>
          <th>Aksi</th>
          <th>Nama</th>
          <th>Email</th>
          <th>Tagihan</th>
          <th>Status Tagihan</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="user in users" :key="user.id">
          <td class="modal-actions">
            <button @click="editUser(user)">Edit</button>
            <button @click="removeUser(user.id)">Hapus</button>
          </td>
          <td>{{ user.name }}</td>
          <td>{{ user.email }}</td>
          <td>{{ formatRp(user.tagihan) }}</td>
          <td>{{ user.status == 1 ? 'Terkirim' : 'Belum Dikirim' }}</td>
        </tr>
      </tbody>
    </table>

    <div class="paging">
      <button @click="changePage(page - 1)" :disabled="page === 1">Prev</button>
      <span>{{ page }} of {{ totalPage }}</span>
      <button @click="changePage(page + 1)" :disabled="page === totalPage">Next</button>
    </div>
  </div>
</template>

<style>
.container {
  width: fit-content;
  margin: 30px auto;
  font-family: Arial;
}

.title {
  text-align: center;
}

.form {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

button {
  padding: 8px;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);

  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-content {
  background: white;
  padding: 20px;
  border-radius: 8px;
  min-width: 300px;
}

.modal-content label {
  display: block;
  margin-top: 15px;
}

.modal-content input {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
}

.modal-actions {
  display: flex;
  gap: 8px;
}

.error {
  display: block;
  margin-top: 4px;
  color: red;
  font-size: 12px;
}

.paging {
  margin-top: 15px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.paging span {
  margin-top: 8px;
}
</style>
