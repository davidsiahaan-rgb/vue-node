import axios from 'axios'

const API = 'http://localhost:3000/users'

export const getUsers = async (page) => {
  const response = await axios.get(`${API}?page=${page}`)
  return response.data
}

export const createUser = async (data) => {
  const response = await axios.post(API, data)
  return response.data
}

export const updateUser = async (id, data) => {
  const response = await axios.put(`${API}/${id}`, data)

  return response.data
}

export const deleteUser = async (id) => {
  const response = await axios.delete(`${API}/${id}`)

  return response.data
}

export const downloadUsers = async () => {
  const response = await axios.get(`${API}/download`, { responseType: 'blob' })
  return response.data
}
